"""Árboles de calle revisados a mano: forma podada, falsos fuera y los que faltaban.

Aplica tools/arboles_calle.json sobre public/assets/arboles.json (08_arboles.py, ya recolocado por
11_suelo.py). Trabaja por posición, así que se puede repetir: lo ya quitado no está, un tipo ya cambiado se
queda igual y los de «poner» se retiran y se vuelven a poner sobre la acera que haya en ese momento.
Uso: python tools/19_arboles_calle.py
"""
from __future__ import annotations

import json
import math
from statistics import median

from PIL import Image
from shapely import STRtree
from shapely.geometry import LineString, Point, shape
from shapely.ops import linemerge

from comun import RAIZ, cargar_config, dir_assets

TIPOS_PODADOS = ["bola", "trasmocho", "platano"]
CERCA_M = 0.3            # un punto anotado y su árbol (0,1 m de redondeo)
ALTURA_BOLA_MAX = 5.0    # más que esto, el LiDAR ha cogido un cable, una farola o la fachada
HUECO_M = 2.0            # no se pone un árbol más cerca que esto de otro
PODABLE = {"bola": (7.0, 2.3), "trasmocho": (8.0, 3.0)}   # altura y radio máximos: lo mayor es otro árbol
AL_CENTRO_M = 0.3        # sin hilera de la que copiar el sitio: del centro de la acera hacia el bordillo
FACHADA_M = 0.6          # del tronco a la fachada, como poco
X, Z, ALTURA, RADIO, TIPO = range(5)


def ejes(ruta) -> dict[str, LineString]:
    """El tramo continuo más largo de cada calle, siempre de oeste a este o de norte a sur."""
    trozos: dict[str, list] = {}
    for f in json.loads(ruta.read_text(encoding="utf-8"))["features"]:
        g = shape(f["geometry"])
        if g.geom_type == "LineString":
            trozos.setdefault(f["properties"].get("nombre"), []).append(g)
    salida = {}
    for nombre, lista in trozos.items():
        union = linemerge(lista) if len(lista) > 1 else lista[0]
        g = max(getattr(union, "geoms", [union]), key=lambda t: t.length)
        (x0, z0), (x1, z1) = g.coords[0], g.coords[-1]
        ancho, alto = x1 - x0, z1 - z0
        if (ancho if abs(ancho) > abs(alto) else alto) < 0:
            g = LineString(list(g.coords)[::-1])
        salida[nombre] = g
    return salida


def punto(eje: LineString, s: float, w: float) -> tuple[float, float]:
    """Punto a s metros por el eje y w metros a su derecha."""
    a, b = eje.interpolate(max(0, s - 4)), eje.interpolate(min(eje.length, s + 4))
    largo = math.hypot(b.x - a.x, b.y - a.y)
    p = eje.interpolate(s)
    return p.x - (b.y - a.y) / largo * w, p.y + (b.x - a.x) / largo * w


def en_calle(eje: LineString, x: float, z: float) -> tuple[float, float]:
    """(s, w) de un punto: metros por el eje y separación (positiva a la derecha)."""
    p = Point(x, z)
    s = eje.project(p)
    q = eje.interpolate(s)
    x1, z1 = punto(eje, s, 1)
    lado = (x - q.x) * (x1 - q.x) + (z - q.y) * (z1 - q.y)
    return s, math.copysign(p.distance(eje), lado)


def centros_acera(assets) -> list:
    """Tramos de calle con la distancia del eje al centro de sus aceras (11_suelo.py)."""
    lineas = {f["properties"]["id"].lstrip("w"): list(shape(f["geometry"]).coords)
              for f in json.loads((assets / "osm" / "calles.geojson").read_text(encoding="utf-8"))["features"]
              if f["geometry"]["type"] == "LineString"}
    aceras = json.loads((assets / "osm" / "aceras.json").read_text(encoding="utf-8"))["calles"]
    return [(LineString(lineas[k][i:i + 2]), izq[i], dcha[i]) for k, (izq, dcha) in aceras.items() if k in lineas
            for i in range(min(len(lineas[k]) - 1, len(izq), len(dcha)))]


def centro_acera(tramos: list, x: float, z: float) -> float | None:
    p = Point(x, z)
    linea, izq, dcha = min(tramos, key=lambda t: t[0].distance(p))
    if linea.distance(p) > 12:
        return None
    (x0, z0), (x1, z1) = linea.coords
    return dcha if (x1 - x0) * (z - z0) - (z1 - z0) * (x - x0) > 0 else izq


def cercano(arboles: list, x: float, z: float, radio: float):
    mejor = min(arboles, key=lambda a: math.hypot(a[X] - x, a[Z] - z))
    return mejor if math.hypot(mejor[X] - x, mejor[Z] - z) <= radio else None


def main() -> int:
    assets = dir_assets(cargar_config())
    reglas = json.loads((RAIZ / "tools" / "arboles_calle.json").read_text(encoding="utf-8"))
    calles = ejes(assets / "osm" / "calles.geojson")
    ruta = assets / "arboles.json"
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    tipos, arboles = datos["tipos"], datos["arboles"]
    tipos += [t for t in TIPOS_PODADOS if t not in tipos]
    antes = len(arboles)
    puestos_antes = {tuple(p) for p in datos.get("puestos", [])}
    arboles[:] = [a for a in arboles if (a[X], a[Z]) not in puestos_antes]

    quitados = 0
    for x, z in reglas["quitar"]:
        a = cercano(arboles, x, z, CERCA_M)
        if a:
            arboles.remove(a)
            quitados += 1

    # Anotados uno a uno: mandan sobre la regla de su calle (menos «frondosa»: solo dice que no es palmera).
    # «sin_podar» es una frondosa segura, aunque esté en una calle de podados
    fijos, cambios = set(), 0
    for tipo, puntos in reglas["sueltos"].items():
        for x, z in puntos:
            a = cercano(arboles, x, z, CERCA_M)
            if a is None:
                print(f"  sin árbol en ({x}, {z}): {tipo}")
                continue
            if tipo == "frondosa":
                if tipos[a[TIPO]] != "palmera":
                    continue
            else:
                fijos.add(id(a))
            t = tipos.index("frondosa" if tipo == "sin_podar" else tipo)
            cambios += a[TIPO] != t
            a[TIPO] = t

    medidas = {}         # (calle, lado) → [separación, altura, radio] de los árboles de esa acera
    podables = {tipos.index(t) for t in ("frondosa", "conifera", *TIPOS_PODADOS)}
    for r in reglas["calles"]:
        eje = calles[r["calle"]]
        alto_max, radio_max = PODABLE[r["tipo"]]
        n = 0
        for a in arboles:
            if abs(a[X] - eje.centroid.x) > eje.length:
                continue
            s, w = en_calle(eje, a[X], a[Z])
            if not (r["desde"] <= s <= r["hasta"] and abs(w) <= r["ancho"]) or a[ALTURA] > alto_max or a[RADIO] > radio_max:
                continue
            if id(a) not in fijos and a[TIPO] in podables:
                cambios += a[TIPO] != tipos.index(r["tipo"])
                a[TIPO] = tipos.index(r["tipo"])
            if a[TIPO] == tipos.index(r["tipo"]):
                medidas.setdefault((r["calle"], 1 if w > 0 else -1), []).append((abs(w), a[ALTURA], a[RADIO], *a[5:8]))
                n += 1
        print(f"  {r['calle']}: {n} de tipo {r['tipo']}")

    for a in arboles:
        if tipos[a[TIPO]] == "bola":
            a[ALTURA] = min(a[ALTURA], ALTURA_BOLA_MAX)

    puestos = []
    tramos = centros_acera(assets)
    casas = [shape(f["geometry"]) for f in json.loads((assets / "buildings.geojson").read_text(encoding="utf-8"))["features"]]
    indice = STRtree(casas)

    def fachada(x: float, z: float) -> float:
        q = Point(x, z)
        return casas[indice.nearest(q)].distance(q)

    rejilla = json.loads((assets / "suelo" / "suelo.json").read_text(encoding="utf-8"))
    suelo = Image.open(assets / "suelo" / "tipos.png").convert("RGB")

    def calzada(x: float, z: float) -> bool:
        paso = rejilla["paso_m"]
        return suelo.getpixel((int((x - rejilla["x0"]) / paso), int((z - rejilla["z0"]) / paso)))[0] > 100

    def en_acera(eje, s, lado, w):
        """Sitio del tronco: en la hilera de su acera o, si no la hay, cerca del centro de la acera."""
        if w is None:
            centro = centro_acera(tramos, *punto(eje, s, lado * 5))
            if centro is None:
                return None
            w = centro - AL_CENTRO_M
        while w > 2 and fachada(*punto(eje, s, lado * w)) < FACHADA_M:
            w -= 0.1
        # Fuera de la calzada; si entonces toca la fachada, es que ahí no cabe
        for _ in range(25):
            if not calzada(*punto(eje, s, lado * w)):
                q = punto(eje, s, lado * w)
                return q if fachada(*q) >= FACHADA_M - 0.15 else None
            w += 0.1
        return None

    for p in reglas["poner"]:
        if "xz" in p:
            nuevos = [(x, z, p["altura"], p["radio"], 82, 96, 62) for x, z in p["xz"]]
        else:
            eje = calles[p["calle"]]
            de_calle = [m for (c, _), l in medidas.items() if c == p["calle"] for m in l]
            if len(de_calle) < 3:                    # calle sin muestras: las de todas las de su forma
                iguales = {r["calle"] for r in reglas["calles"] if r["tipo"] == p["tipo"]}
                de_calle = [m for (c, _), l in medidas.items() if c in iguales for m in l]
            de_lado = medidas.get((p["calle"], p["lado"]), [])
            w = median(m[0] for m in de_lado) if len(de_lado) >= 3 else None
            altura, radio, *color = (median(m[k] for m in de_calle) for k in range(1, 6))
            sitios = [en_acera(eje, s, p["lado"], w) for s in p["s"]]
            nuevos = [(*q, altura, radio, *color) for q in sitios if q]
            for sitio, q in zip(p["s"], sitios):
                if q is None:
                    print(f"  no cabe en la acera: {p['calle']}, metro {sitio}")
        for x, z, altura, radio, *color in nuevos:
            if cercano(arboles, x, z, HUECO_M):
                continue
            arboles.append([round(x, 2), round(z, 2), round(altura, 1), round(radio, 2), tipos.index(p["tipo"]),
                            *(int(c) for c in color)])
            puestos.append([round(x, 2), round(z, 2)])

    datos["puestos"] = sorted(list(p) for p in puestos)      # vistos en la ortofoto, no medidos en el LiDAR
    ruta.write_text(json.dumps(datos, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"Árboles: {antes} → {len(arboles)} · quitados {quitados} · tipo cambiado {cambios} · "
          f"puestos {len(puestos)} (antes {len(puestos_antes)})")
    for i, t in enumerate(tipos):
        lista = [a for a in arboles if a[TIPO] == i]
        print(f"  {t}: {len(lista)}" + (f" · altura mediana {median(a[ALTURA] for a in lista):.1f} m · radio {median(a[RADIO] for a in lista):.1f} m" if lista else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
