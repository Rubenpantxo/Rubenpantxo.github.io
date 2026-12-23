"""Losa de las aceras: la superficie levantada que va del bordillo a las fachadas (la usa
16_marcas_viales.py; el juego la pone sobre el terreno en src/escena/aceras.js).

Alto sobre la calzada: ALTO_M junto al bordillo, bajando hasta FONDO_M en la fachada para no tapar
puertas ni escalones (en la realidad la acera entra a ras del portal). En los pasos de cebra se rebaja
a REBAJE_M con una rampa a cada lado, salvo en los sobreelevados, que ya llegan a la altura de la acera.

Salida: <assets>/osm/aceras_malla.bin (+ .json): por vértice Int16 x, z (× 40), alto (mm), u, v (cm; u a lo largo
de la calle, para las juntas), y el índice en Uint16.
"""
from __future__ import annotations

import json
import math

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

ALTO_M = 0.12
FONDO_M = 0.03
REBAJE_M = 0.02
RAMPA_M = 1.2
SOLAPE_M = 0.07               # la losa empieza bajo el listón del bordillo (16 cm, centrado en el borde)
PASO_M = 3.0                  # trozos a lo largo de la calle…
PASO_REBAJE_M = 0.6           # … y junto a un paso rebajado
TESELA_M = 24.0
CICLO_U_M = 30.0              # múltiplo de la separación de juntas: u se reinicia sin que se note
ESCALA = 40


def poligonos(g):
    if g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g]
    return [p for q in getattr(g, "geoms", []) for p in poligonos(q)]


class Rebajes:
    """Cuánto se rebaja la acera en cada punto por los pasos de cebra a ras de calzada (0 nada, 1 del todo)."""

    def __init__(self, pasos, largo_cebra):
        self.pasos = [p for p in pasos if not p.get("elevado")]
        self.medio = largo_cebra / 2 + 0.2

    def en(self, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        m = np.zeros(x.shape)
        for p in self.pasos:
            qx, qz = x - p["x"], z - p["z"]
            ancho = np.abs(qx * p["dx"] + qz * p["dz"])        # a lo ancho de la calle
            largo = np.abs(-qx * p["dz"] + qz * p["dx"])       # a lo largo
            dentro = np.clip((self.medio + RAMPA_M - largo) / RAMPA_M, 0, 1)
            m = np.maximum(m, np.where(ancho < p["largo"] / 2 + 3.5, dentro, 0))
        return m

    def cerca(self, x, z):
        return any(math.hypot(x - p["x"], z - p["z"]) < p["largo"] / 2 + 5 for p in self.pasos)


def cortes(linea_s, puntos, rebajes):
    """Posiciones a lo largo de la calle donde se corta la losa."""
    s, salida = 0.0, [0.0]
    fin = float(linea_s[-1])
    while s < fin - 1e-6:
        i = int(np.clip(np.searchsorted(linea_s, s), 0, len(linea_s) - 1))
        s = min(fin, s + (PASO_REBAJE_M if rebajes.cerca(*puntos[i]) else PASO_M))
        salida.append(s)
    return salida


def bordillo_con_alto(linea, rebajes):
    """Línea del bordillo → [[x, z, alto]…], con más puntos donde se rebaja."""
    c = list(linea.coords)
    salida = []
    for (x0, z0), (x1, z1) in zip(c[:-1], c[1:]):
        l = math.hypot(x1 - x0, z1 - z0)
        cerca = rebajes.cerca((x0 + x1) / 2, (z0 + z1) / 2) or rebajes.cerca(x0, z0) or rebajes.cerca(x1, z1) \
            or any(LineString([(x0, z0), (x1, z1)]).distance(shapely.Point(p["x"], p["z"])) < p["largo"] / 2 + 5 for p in rebajes.pasos)
        n = max(1, math.ceil(l / PASO_REBAJE_M)) if cerca else 1
        for k in range(n):
            salida.append((x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n))
    salida.append(c[-1])
    p = np.array(salida)
    m = rebajes.en(p[:, 0], p[:, 1])
    alto = ALTO_M + (REBAJE_M - ALTO_M) * m
    # Fuera los puntos que no aportan (en línea recta y con el mismo alto que los de al lado)
    q = [0]
    for i in range(1, len(p) - 1):
        a, b = p[i] - p[q[-1]], p[i + 1] - p[i]
        recto = abs(a[0] * b[1] - a[1] * b[0]) < 1e-3 * (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)
        if not (recto and abs(alto[i] - alto[q[-1]]) < 1e-3 and abs(alto[i + 1] - alto[i]) < 1e-3):
            q.append(i)
    q.append(len(p) - 1)
    return [[round(float(p[i][0]), 2), round(float(p[i][1]), 2), round(float(alto[i]), 3)] for i in q]


def crea_losa(assets, acera, calzada, tiras, rebajes):
    """acera: polígono de todas las aceras de calle; tiras: CalzadaVariable de cada calle con acera."""
    losa = acera.difference(calzada.buffer(SOLAPE_M)).buffer(-0.05).buffer(0.05).simplify(0.04)
    losa = unary_union([p for p in poligonos(losa) if p.area > 0.4])
    contorno = losa.boundary
    borde_calzada = calzada.buffer(SOLAPE_M).boundary
    # Lo que no da a la calzada: fachadas, tapias y extremos
    fondo = contorno.difference(borde_calzada.buffer(0.12))
    # Lo que queda por cubrir, en teselas: restar cada trozo de la losa entera tardaría minutos
    resto = {}
    for pol in poligonos(losa):
        x0, z0, x1, z1 = pol.bounds
        for i in range(math.floor(x0 / TESELA_M), math.floor(x1 / TESELA_M) + 1):
            for j in range(math.floor(z0 / TESELA_M), math.floor(z1 / TESELA_M) + 1):
                q = pol.intersection(shapely.box(i * TESELA_M, j * TESELA_M, (i + 1) * TESELA_M, (j + 1) * TESELA_M))
                if q.area > 0.01:
                    resto[i, j] = resto[i, j].union(q) if (i, j) in resto else q

    def toma(trozo):
        """Parte de la losa que cae en «trozo» y que aún no se ha hecho."""
        x0, z0, x1, z1 = trozo.bounds
        piezas = []
        for i in range(math.floor(x0 / TESELA_M), math.floor(x1 / TESELA_M) + 1):
            for j in range(math.floor(z0 / TESELA_M), math.floor(z1 / TESELA_M) + 1):
                q = resto.get((i, j))
                if q is not None and q.intersects(trozo):
                    piezas.append(q.intersection(trozo))
                    resto[i, j] = q.difference(trozo)
        return unary_union(piezas) if piezas else None

    vertices, indice = {}, []

    def agrega(pieza, uv_de):
        for pol in poligonos(pieza):
            if pol.area < 0.01:
                continue
            for t in shapely.constrained_delaunay_triangles(pol).geoms:
                c = list(t.exterior.coords)[:3]
                (ax, az), (bx, bz), (cx, cz) = c
                if (bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0:      # normal hacia arriba (+y)
                    c = [c[0], c[2], c[1]]
                ks = []
                for x, z in c:
                    u, v = uv_de(x, z)
                    clave = (round(x * ESCALA), round(z * ESCALA), round(u * 100), round(v * 100))
                    ks.append(vertices.setdefault(clave, len(vertices)))
                if len({(k) for k in ks}) == 3:
                    indice.extend(ks)

    for cv in tiras:
        s = cortes(cv.s, cv.p, rebajes)
        for lado in (1, -1):
            k = 0 if lado > 0 else 1
            for a, b in zip(s[:-1], s[1:]):
                ss = np.unique(np.concatenate([[a], cv.s[(cv.s > a) & (cv.s < b)], [b]]))
                p = np.stack([np.interp(ss, cv.s, cv.p[:, j]) for j in (0, 1)], 1)
                nn = np.stack([np.interp(ss, cv.s, cv.normal[:, j]) for j in (0, 1)], 1) * lado
                d0 = np.interp(ss, cv.s, cv.bordillo[k]) - 0.6
                d1 = np.interp(ss, cv.s, cv.fachada[k]) + 0.3
                trozo = Polygon(np.vstack([p + nn * d0[:, None], (p + nn * d1[:, None])[::-1]]))
                if not trozo.is_valid:
                    trozo = trozo.buffer(0)
                pieza = toma(trozo)
                if pieza is None or pieza.area < 0.01:
                    continue
                i = int(np.clip(round((a + b) / 2 / (cv.s[1] - cv.s[0])), 0, len(cv.s) - 1))
                o, n = cv.p[i], cv.normal[i] * lado
                t = np.array([cv.normal[i][1], -cv.normal[i][0]])     # sentido de la vía
                u0 = cv.s[i] - CICLO_U_M * math.floor(a / CICLO_U_M)
                agrega(pieza, lambda x, z: (u0 + (x - o[0]) * t[0] + (z - o[1]) * t[1], (x - o[0]) * n[0] + (z - o[1]) * n[1]))
    # Esquinas y lo que no cubre ninguna tira: en cuadros de PASO_M
    for pol in [p for q in resto.values() for p in poligonos(q)]:
        x0, z0, x1, z1 = pol.bounds
        for i in range(math.floor(x0 / PASO_M), math.ceil(x1 / PASO_M)):
            for j in range(math.floor(z0 / PASO_M), math.ceil(z1 / PASO_M)):
                cuadro = shapely.box(i * PASO_M, j * PASO_M, (i + 1) * PASO_M, (j + 1) * PASO_M)
                agrega(pol.intersection(cuadro), lambda x, z: (x - CICLO_U_M * math.floor(i * PASO_M / CICLO_U_M), z - CICLO_U_M * math.floor(j * PASO_M / CICLO_U_M)))

    v = np.array(list(vertices), float)
    x, z = v[:, 0] / ESCALA, v[:, 1] / ESCALA
    puntos = shapely.points(x, z)
    dk = shapely.distance(puntos, borde_calzada)
    df = shapely.distance(puntos, fondo) if not fondo.is_empty else np.full(len(x), 1e3)
    alto = ALTO_M - (ALTO_M - FONDO_M) * dk / np.maximum(dk + df, 1e-6)
    m = rebajes.en(x, z)
    alto = alto + (np.minimum(REBAJE_M, alto) - alto) * m
    datos = np.stack([v[:, 0], v[:, 1], np.round(alto * 1000), v[:, 2], v[:, 3]], 1)
    datos = np.clip(datos, -32768, 32767).astype("<i2")
    tipo = "<u2" if len(x) <= 65535 else "<u4"
    ind = np.array(indice, dtype=tipo)
    relleno = b"\0" * (-(datos.nbytes) % 4)
    (assets / "osm" / "aceras_malla.bin").write_bytes(datos.tobytes() + relleno + ind.tobytes())
    (assets / "osm" / "aceras_malla.json").write_text(json.dumps({
        "archivo": "aceras_malla.bin", "vertices": len(x), "indices": len(ind), "indice_bytes": ind.itemsize,
        "escala_xz": ESCALA, "formato": "por vértice Int16 x, z (÷ escala_xz, m), alto (mm sobre el terreno), u, v (cm); luego el índice"},
        ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  losa de las aceras: {losa.area / 1e4:.2f} ha, {len(x)} vértices, {len(ind) // 3} triángulos")
