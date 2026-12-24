"""Paso F8 — Farolas del alumbrado público.

Solo las que existen (Rubén, 2026-12-24: quedaban farolas inventadas y algunas en medio de la calle).
OpenStreetMap no tiene farolas en Cabanillas; las de tools/farolas_vistas.json son las que se ven en la
ortofoto por su sombra o su luminaria, repasadas una a una. Aquí se colocan en la acera: entre el
bordillo y la fachada de su calle (calzadas.py), nunca en la calzada. Donde no se ve ninguna no se pone.
Altura: la del LiDAR (percentil 75 de las de su calle, que la mancha rara vez coge la punta).
Rumbo: hacia el eje de la calle (el brazo vuela sobre la calzada).

Salida: <assets>/farolas.json {farolas: [{x, z, h, rumbo, f}]}

Uso: conda run -n cabdrive python tools/17_farolas.py   (después de 13_muros.py y 15_osm_elementos.py)
"""
from __future__ import annotations

import importlib
import json
import math
import sys
from pathlib import Path

import numpy as np
from shapely import STRtree
from shapely.geometry import Point, shape
from shapely.ops import unary_union

import calzadas
from comun import cargar_config, cargar_origin, dir_assets

DESDE_BORDILLO_M = 0.35
DESDE_FACHADA_M = 0.25
MEDIA_TRAVESIA_M = 6.0        # como en 16_marcas_viales.py
ACERA_SIN_FACHADA_M = 1.8
ALTO_POR_CALLE_MIN = 3        # alturas del LiDAR en una calle para fiarse de ellas


def main() -> int:
    config = cargar_config()
    origin = cargar_origin(config)
    assets = dir_assets(config)
    medias = importlib.import_module("15_osm_elementos").MEDIA_CALZADA_M
    calles = [(f["properties"]["id"], shape(f["geometry"]), f["properties"]["tipo"], f["properties"].get("nombre"))
              for f in json.loads((assets / "osm" / "calles.geojson").read_text(encoding="utf-8"))["features"]
              if f["properties"].get("tipo") in medias and not calzadas.sin_asfaltar(f["properties"]["id"])]
    variables = calzadas.calzadas_variables([c[:3] for c in calles], medias, assets, config, origin)
    tiras = {c[0]: variables.get(calzadas.id_osm(c[0])) for c in calles}
    for i, linea, tipo, _ in calles:
        if tipo == "primary":
            tiras[i] = calzadas.franja_travesia(linea, MEDIA_TRAVESIA_M, ACERA_SIN_FACHADA_M, assets, config, origin)
    calzada = unary_union([tiras[i].calzada() if tiras[i] else l.buffer(medias[t], cap_style="flat") for i, l, t, _ in calles])
    indice = STRtree([c[1] for c in calles])

    vistas = json.loads((Path(__file__).parent / "farolas_vistas.json").read_text(encoding="utf-8"))["farolas"]
    alturas = {}
    for f in vistas:
        f["calle"] = int(indice.nearest(Point(f["x"], f["z"])))
        if "h" in f:
            alturas.setdefault(calles[f["calle"]][3], []).append(f["h"])
    general = float(np.percentile([h for hs in alturas.values() for h in hs], 75))

    farolas, fuera = [], []
    for f in vistas:
        i, linea, _, nombre = calles[f["calle"]]
        cv = tiras[i]
        x, z = f["x"], f["z"]
        if cv:
            lado, d, borde, k = cv.bordillo_en(x, z)
            fachada = float(cv.fachada[0 if lado > 0 else 1][k])
            bien = min(max(d, borde + DESDE_BORDILLO_M), max(borde + DESDE_BORDILLO_M, fachada - DESDE_FACHADA_M))
            n = cv.normal[k] * lado
            x, z = x + n[0] * (bien - d), z + n[1] * (bien - d)
        # En una bocacalle, aún puede caer en la calzada de la otra calle: al borde más cercano
        if calzada.distance(Point(x, z)) < 0.15:
            b = calzada.boundary.interpolate(calzada.boundary.project(Point(x, z)))
            dx, dz = b.x - x, b.y - z
            if not calzada.contains(Point(x, z)):
                dx, dz = -dx, -dz
            m = math.hypot(dx, dz) or 1.0
            x, z = b.x + dx / m * DESDE_BORDILLO_M, b.y + dz / m * DESDE_BORDILLO_M
        if calzada.distance(Point(x, z)) < 0.1 or math.hypot(x - f["x"], z - f["z"]) > 4.5:
            fuera.append((nombre, f["x"], f["z"], round(math.hypot(x - f["x"], z - f["z"]), 1)))
            continue
        q = linea.interpolate(linea.project(Point(x, z)))
        hs = alturas.get(nombre, [])
        h = float(np.percentile(hs, 75)) if len(hs) >= ALTO_POR_CALLE_MIN else general
        farolas.append({"x": round(x, 2), "z": round(z, 2), "h": round(h, 2),
                        "rumbo": round(math.atan2(q.x - x, q.y - z), 2), "f": f["de"]})
    (assets / "farolas.json").write_text(json.dumps({
        "sistema": "local: x este, z sur (m); h = altura (m); rumbo = atan2(dx, dz) hacia la calle",
        "fuentes": "Vistas en la ortofoto PNOA (sombra o luminaria); altura del LiDAR PNOA 2024",
        "farolas": farolas}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Farolas: {len(farolas)} de {len(vistas)} vistas; ninguna en la calzada. Sin sitio en la acera: {fuera}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
