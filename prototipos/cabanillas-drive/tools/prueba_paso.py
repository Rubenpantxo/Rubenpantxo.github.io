"""Ancho libre de las calles: cuánto cabe entre fachadas, muros, árboles, farolas y coches aparcados.

Recorre las calles en tramos de unos 40 m y busca el paso más ancho para ir de punta a punta de cada uno (con
lo que choca en el juego). Falla si los coches aparcados dejan menos de PASO_MIN_M. Las calles que ya son más
estrechas entre fachadas y muros solo se avisan: así salen en el Catastro y el LiDAR.

Uso: conda run -n cabdrive python tools/prueba_paso.py
"""
from __future__ import annotations

import json
import math
import sys

import numpy as np
from affine import Affine
from rasterio.features import rasterize
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, shape

from calzadas import COCHE_ANCHO_M, PASO_MIN_M
from comun import cargar_config, dir_assets

TIPOS = {"primary", "secondary", "tertiary", "residential", "unclassified", "living_street"}
GROSOR_M = {"muro": 0.25, "valla": 0.12, "contencion": 0.4}      # src/escena/muros.js
PIXEL_M = 0.1
PASILLO_M = 9.0
TOLERANCIA_M = 0.2                                              # la rejilla y las curvas


def cuello(linea, obstaculos):
    x0, y0, x1, y1 = linea.buffer(PASILLO_M).bounds
    forma = (int((y1 - y0) / PIXEL_M) + 1, int((x1 - x0) / PIXEL_M) + 1)
    tr = Affine(PIXEL_M, 0, x0, 0, PIXEL_M, y0)
    pasillo = rasterize([linea.buffer(PASILLO_M, cap_style="flat")], out_shape=forma, transform=tr, dtype="uint8") > 0
    ocupado = rasterize([(g, 1) for g in obstaculos], out_shape=forma, transform=tr, dtype="uint8") > 0
    libre = np.where(pasillo, ndimage.distance_transform_edt(~ocupado) * PIXEL_M * 2, 0)
    yy, xx = np.ogrid[:forma[0], :forma[1]]
    puntas = [((xx * PIXEL_M + x0 - p[0]) ** 2 + (yy * PIXEL_M + y0 - p[1]) ** 2) < 36
              for p in (linea.coords[0], linea.coords[-1])]
    bajo, alto = 0.0, 16.0
    while alto - bajo > 0.05:
        medio = (bajo + alto) / 2
        zonas, _ = ndimage.label(libre >= medio, structure=np.ones((3, 3)))
        comunes = np.intersect1d(zonas[puntas[0]], zonas[puntas[1]])
        if (comunes > 0).any():
            bajo = medio
        else:
            alto = medio
    return bajo


def caja(c):
    largo = min(max(c["largo"], 4.1), 5.4)
    fx, fz = math.sin(c["rumbo"]) * largo / 2, math.cos(c["rumbo"]) * largo / 2
    lx, lz = -math.cos(c["rumbo"]) * COCHE_ANCHO_M / 2, math.sin(c["rumbo"]) * COCHE_ANCHO_M / 2
    return Polygon([(c["x"] + fx * a + lx * b, c["z"] + fz * a + lz * b) for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))])


def main() -> int:
    assets = dir_assets(cargar_config())

    def lee(nombre):
        return json.loads((assets / nombre).read_text(encoding="utf-8"))
    fijos = [shape(f["geometry"]) for f in lee("buildings.geojson")["features"]]
    fijos += [LineString(m["p"]).buffer(GROSOR_M.get(m["t"], 0.25) / 2, cap_style="flat") for m in lee("muros.json")["muros"]
              if len(m["p"]) >= 2]
    fijos += [Point(a[0], a[1]).buffer(0.2) for a in lee("arboles.json")["arboles"]]
    fijos += [Point(f["x"], f["z"]).buffer(0.15) for f in lee("farolas.json")["farolas"]]
    coches = [caja(c) for c in lee("coches_aparcados.json")["coches"]]
    arbol_fijos, arbol_coches = STRtree(fijos), STRtree(coches)

    tramos = estrechos = fallos = 0
    for f in lee("osm/calles.geojson")["features"]:
        linea, p = shape(f["geometry"]), f["properties"]
        if p.get("tipo") not in TIPOS or linea.geom_type != "LineString":
            continue
        n = max(1, round(linea.length / 40))
        for k in range(n):
            tramo = LineString([linea.interpolate(linea.length * (k + t / 20) / n) for t in range(21)])
            zona = tramo.buffer(PASILLO_M + 1)
            quietos = [fijos[j] for j in arbol_fijos.query(zona)]
            aparcados = [coches[j] for j in arbol_coches.query(zona)]
            tramos += 1
            if tramo.length < 3 or not (quietos or aparcados):
                continue
            medio = tramo.interpolate(0.5, normalized=True)
            donde = f"{p.get('nombre') or 'sin nombre'} ({medio.x:.0f}, {medio.y:.0f})"
            sin = cuello(tramo, quietos) if quietos else 16.0
            con = cuello(tramo, quietos + aparcados) if aparcados else sin
            if sin < PASO_MIN_M:
                estrechos += 1
                print(f"  aviso  {donde}: {sin:.1f} m entre fachadas y muros")
            if con < min(sin, PASO_MIN_M) - TOLERANCIA_M:
                fallos += 1
                print(f"  FALLO  {donde}: {con:.1f} m con los coches aparcados ({sin:.1f} m sin ellos)")
    print(f"{tramos} tramos de calle; {estrechos} estrechos de por sí; {fallos} cerrados por coches aparcados")
    print("TODO BIEN" if not fallos else f"{fallos} FALLOS")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
