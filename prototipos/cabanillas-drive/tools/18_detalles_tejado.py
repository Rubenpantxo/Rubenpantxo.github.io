"""Paso R3 — Detalles de los tejados: placas solares, claraboyas, chimeneas y tejas de cumbrera.

Las placas, claraboyas y chimeneas son las que se ven en la ortofoto (tools/tejados_vistos.json);
aquí se asienta cada una sobre el tejado de su edificio (09_tejados.py). Las cumbreras y limatesas
son las aristas en las que se juntan dos faldones.

Salida: <assets>/tejados_detalles.json {edificios: {id: {placas, claraboyas, chimeneas, cumbreras}}}
    placas, claraboyas  [x, y, z, ancho, fondo, ángulo (rad), dy/dx, dy/dz, …módulos a lo ancho y a lo
                        fondo | tipo]; y = centro ya levantado sobre el tejado
    chimeneas           [x, y, z, lado, alto, giro (rad), color]
    cumbreras           [x0, y0, z0, x1, y1, z1]

Uso: conda run -n cabdrive python tools/18_detalles_tejado.py   (después de 09_tejados.py)
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np
from shapely import STRtree
from shapely.affinity import translate
from shapely.geometry import Point, Polygon, shape

from comun import cargar_config, dir_assets

MODULO_M = (1.05, 1.75)          # módulo fotovoltaico corriente
SOBRE_TEJADO_M = {"placas": 0.10, "claraboyas": 0.06}
SOBRE_MAX_M = 0.35
CUMBRERA_MIN_M = 0.8
PENDIENTE_MIN = 0.07             # m/m: por debajo es cubierta plana, sin cumbrera de teja


class Tejado:
    """Triángulos del tejado de un edificio, para saber la altura en un punto."""

    def __init__(self, f, entrada, vertices, indices):
        p = f["properties"]
        self.plano = p["base_y"] + p["height"]
        self.tri = np.empty((0, 3, 3))
        if entrada:
            desde, n, di, ni = entrada["t"]
            v = vertices[desde:desde + n] / 100.0 + np.array(entrada["ref"])
            self.tri = v[indices[di:di + ni].astype(int)].reshape(-1, 3, 3)

    def altura(self, x, z):
        if not len(self.tri):
            return self.plano
        a, b, c = self.tri[:, 0], self.tri[:, 1], self.tri[:, 2]
        d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2])
        d = np.where(np.abs(d) < 1e-9, np.nan, d)
        u = ((b[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (z - c[:, 2])) / d
        v = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / d
        dentro = (u >= -1e-3) & (v >= -1e-3) & (u + v <= 1.001)
        if not dentro.any():
            return None
        return float((u * a[:, 1] + v * b[:, 1] + (1 - u - v) * c[:, 1])[dentro].max())

    def cumbreras(self):
        lados = {}
        for t in self.tri:
            n = np.cross(t[1] - t[0], t[2] - t[0])
            largo = math.sqrt(float((n * n).sum()))
            if largo < 1e-6:
                continue
            n = n / largo * (1 if n[1] >= 0 else -1)
            for i in range(3):
                p, q, o = t[i], t[(i + 1) % 3], t[(i + 2) % 3]
                clave = tuple(sorted((tuple(np.round(p, 2)), tuple(np.round(q, 2)))))
                lados.setdefault(clave, []).append((n, o))
        salida = []
        for (p, q), caras in lados.items():
            if len(caras) != 2 or math.dist(p, q) < CUMBRERA_MIN_M:
                continue
            (n1, _), (n2, o2) = caras
            pendientes = [math.hypot(n[0], n[2]) / max(n[1], 1e-3) for n in (n1, n2)]
            if float((n1 * n2).sum()) < 0.995 and max(pendientes) > PENDIENTE_MIN and float((n1 * (o2 - np.array(p))).sum()) < -0.02:
                salida.append([round(float(v), 2) for v in (*p, *q)])
        return salida


def asienta(tejado, x, z, w, h, angulo, sobre):
    """Plano que mejor sigue el tejado bajo un rectángulo: (y del centro, dy/dx, dy/dz)."""
    c, s = math.cos(angulo), math.sin(angulo)
    puntos = []
    for a in np.linspace(-0.48, 0.48, 7):
        for b in np.linspace(-0.48, 0.48, 7):
            dx, dz = a * w * c - b * h * s, a * w * s + b * h * c
            y = tejado.altura(x + dx, z + dz)
            if y is not None:
                puntos.append((dx, dz, y))
    if len(puntos) < 12:
        return None
    p = np.array(puntos)
    # Mínimos cuadrados a mano (2 × 2): en Windows, LAPACK y shapely chocan fuera de conda run
    m = p.mean(0)
    q = p - m
    sxx, szz, sxz = (q[:, 0] ** 2).sum(), (q[:, 1] ** 2).sum(), (q[:, 0] * q[:, 1]).sum()
    sxy, szy = (q[:, 0] * q[:, 2]).sum(), (q[:, 1] * q[:, 2]).sum()
    det = sxx * szz - sxz * sxz
    if det < 1e-6:
        return None
    gx, gz = (sxy * szz - szy * sxz) / det, (szy * sxx - sxy * sxz) / det
    y0 = m[2] - gx * m[0] - gz * m[1]
    if math.hypot(gx, gz) > 0.9:
        return None
    sobra = float((p[:, 2] - gx * p[:, 0] - gz * p[:, 1] - y0).max())
    return y0 + min(sobra + sobre, SOBRE_MAX_M), gx, gz


def mete_en_huella(huella, x, z, w, h, angulo):
    """La foto está algo desplazada en los tejados altos: corre el rectángulo (máx. 1,2 m) para que
    no vuele fuera de su edificio."""
    c, s = math.cos(angulo), math.sin(angulo)
    base = Polygon([(x + a * w * c - b * h * s, z + a * w * s + b * h * c)
                    for a, b in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5))])
    mejor = None
    for dx in np.arange(-1.2, 1.21, 0.2):
        for dz in np.arange(-1.2, 1.21, 0.2):
            coste = translate(base, dx, dz).difference(huella).area + 0.05 * math.hypot(dx, dz)
            if mejor is None or coste < mejor[0] - 1e-6:
                mejor = (coste, dx, dz)
    return x + float(mejor[1]), z + float(mejor[2])


def modulos(w, h):
    """Filas y columnas de módulos que mejor llenan w × h, en vertical o apaisados."""
    mejor = None
    for a, b in (MODULO_M, MODULO_M[::-1]):
        nu, nv = max(1, round(w / a)), max(1, round(h / b))
        e = abs(math.log(w / nu / a)) + abs(math.log(h / nv / b))
        if mejor is None or e < mejor[0]:
            mejor = (e, nu, nv)
    return mejor[1:]


def main() -> int:
    assets = dir_assets(cargar_config())
    vistos = json.loads((Path(__file__).parent / "tejados_vistos.json").read_text(encoding="utf-8"))
    edificios = json.loads((assets / "buildings.geojson").read_text(encoding="utf-8"))["features"]
    indice_tejados = json.loads((assets / "tejados.json").read_text(encoding="utf-8"))
    nv, ni = indice_tejados["binario"]["vertices"], indice_tejados["binario"]["indices"]
    crudo = (assets / "tejados.bin").read_bytes()
    vertices = np.frombuffer(crudo, "<i2", nv * 3).reshape(-1, 3)
    indices = np.frombuffer(crudo, "<u2", ni, nv * 6)

    huellas = [shape(f["geometry"]) for f in edificios]
    arbol = STRtree(huellas)
    tejados = [Tejado(f, indice_tejados["edificios"].get(str(f["properties"]["id"])), vertices, indices) for f in edificios]
    salida, fuera = {}, []

    def de(k):
        return salida.setdefault(str(edificios[k]["properties"]["id"]), {})

    def giro(k):
        c = np.array(huellas[k].exterior.coords)
        d = np.diff(c, axis=0)
        i = np.hypot(*d.T).argmax()
        return math.atan2(d[i, 1], d[i, 0])

    r = lambda *v: [round(float(a), 3) for a in v]
    for clase in ("placas", "claraboyas"):
        for q in vistos[clase]:
            x, z, w, h, grados = q[:5]
            k = int(arbol.nearest(Point(x, z)))
            a = math.radians(grados)
            x, z = mete_en_huella(huellas[k], x, z, w, h, a)
            plano = asienta(tejados[k], x, z, w, h, a, SOBRE_TEJADO_M[clase]) if huellas[k].distance(Point(x, z)) < 0.5 else None
            if plano is None:
                fuera.append((clase, x, z))
                continue
            y, gx, gz = plano
            extra = list(modulos(w, h * math.sqrt(1 + gx * gx + gz * gz))) if clase == "placas" else [q[5]]
            de(k).setdefault(clase, []).append(r(x, y, z, w, h, a, gx, gz) + extra)
    for x, z, lado, alto, color in vistos["chimeneas"]:
        k = int(arbol.nearest(Point(x, z)))
        y = tejados[k].altura(x, z) if huellas[k].distance(Point(x, z)) < 0.5 else None
        if y is None:
            fuera.append(("chimenea", x, z))
            continue
        de(k).setdefault("chimeneas", []).append(r(x, y, z, lado, alto, giro(k)) + [color])
    n_cumbreras = 0
    for k, t in enumerate(tejados):
        # Las mallas de rejilla (LiDAR sin faldones claros) no tienen aristas de verdad
        e = indice_tejados["edificios"].get(str(edificios[k]["properties"]["id"]))
        if e and e["modo"] == "planos" and (c := t.cumbreras()):
            de(k)["cumbreras"] = c
            n_cumbreras += len(c)
    ruta = assets / "tejados_detalles.json"
    ruta.write_text(json.dumps({
        "fuente": "Ortofoto PNOA (placas, claraboyas y chimeneas vistas) y tejados del LiDAR (cumbreras)",
        "edificios": salida}, separators=(",", ":")), encoding="utf-8")
    cuenta = {c: sum(len(e.get(c, [])) for e in salida.values()) for c in ("placas", "claraboyas", "chimeneas")}
    print(f"Detalles: {cuenta} · cumbreras {n_cumbreras} · {ruta.stat().st_size / 1e3:.0f} KB. Sin tejado debajo: {fuera}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
