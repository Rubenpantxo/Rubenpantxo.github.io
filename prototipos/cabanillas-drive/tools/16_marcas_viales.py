"""Paso F7 — Marcas viales y bordillos: lo que la ortofoto deja borroso a ras de suelo.

Todo sale de <raw>/osm_extra/zona.osm (04b_osm_inventario.py) y de elementos.json (señales):
- Pasos de cebra: vías footway=crossing marcadas (crossing distinto de «unmarked»). Las franjas
  ocupan el tramo de la senda que cae dentro de la calzada (calle con su media calzada).
- Ejes: línea discontinua en el centro de las carreteras y calles principales de doble sentido
  (primary, primary_link, secondary, tertiary). Bordes continuos en la carretera (primary).
- Líneas de detención: en cada STOP (continua) o ceda el paso (discontinua), de la mitad de la
  calzada al bordillo del lado de la señal, a la altura del nodo de OSM.
- Losa de las aceras (aceras_malla.py): de los bordillos a las fachadas.
- Bordillos: contorno de la calzada de las calles del casco (a menos de 25 m de un edificio del
  Catastro), donde empieza la acera. Las medias calzadas son las del resto del pipeline.

Salidas: <assets>/osm/marcas.json (coordenadas locales [x, z]; los bordillos, [x, z, alto]) y aceras_malla.bin/.json

Uso: conda run -n cabdrive python tools/16_marcas_viales.py
"""
from __future__ import annotations

import importlib
import json
import math
import sys

from shapely import STRtree
from shapely.geometry import LineString, MultiLineString, Point, Polygon, shape
from shapely.ops import nearest_points, substring, unary_union

import aceras_malla
import calzadas as calzadas_var
from comun import cargar_config, cargar_origin, dir_assets, dir_raw

elementos = importlib.import_module("15_osm_elementos")
MEDIA = elementos.MEDIA_CALZADA_M
CON_EJE = {"primary", "primary_link", "secondary", "tertiary"}
CON_BORDE = {"primary"}
CON_BORDILLO = {"residential", "living_street", "unclassified", "tertiary", "secondary", "primary", "primary_link", "service"}
CRUCES_SIN_MARCA = {"unmarked", "no"}
# Pasos de OSM que no están pintados en la calle (id de la vía): no se dibujan
SIN_PINTAR = {
    1431146114: "calle la Vicera con San Francisco Javier, norte (Rubén, 2026-12-24: no existe)",
    1431146117: "calle la Vicera con San Isidro, sur (Rubén, 2026-12-24: no existe)",
}
# La misma vía cruza dos veces y solo una está pintada: punto (x, z) del cruce sin franjas en la ortofoto
SIN_PINTAR_AQUI = {1431146180: (402.2, 32.2)}   # delante de la nave del paseo Pamplona
# Pasos pintados solo en parte: tramo con franjas en la ortofoto, en metros desde el centro del cruce
PINTADO_EN_PARTE = {1431146184: (2.2, 4.7)}     # paseo Pamplona: solo cruza el carril bici
CON_BADEN = {"primary", "primary_link"}     # pasos de cebra sobreelevados en la travesía
TRAVESIA = {"primary"}                      # con arcén de aparcamiento en el casco (11_suelo.py)
MEDIA_TRAVESIA_M = 6.0
ACERA_SIN_FACHADA_M = 1.8  # como ACERA_M en 11_suelo.py
DIST_CASCO_M = 25.0
MIN_PASO_M = 2.0
LARGO_CEBRA_M = 3.0        # franjas del paso normal (CEBRA.largo en src/escena/marcas.js)
MESETA_BADEN_M = 4.0       # meseta del paso sobreelevado (BADEN.meseta en src/escena/marcas.js)
HOLGURA_HUECO_M = 0.3


def r2(v):
    return round(float(v), 2)


def lineas(geom):
    if geom.is_empty:
        return []
    if isinstance(geom, LineString):
        return [geom]
    if isinstance(geom, MultiLineString):
        return list(geom.geoms)
    return [g for g in getattr(geom, "geoms", []) if isinstance(g, LineString)]


def coords(linea, paso=None):
    if paso:
        n = max(1, int(math.ceil(linea.length / paso)))
        linea = LineString([linea.interpolate(i / n, normalized=True) for i in range(n + 1)])
    return [[r2(x), r2(z)] for x, z in linea.coords]


def main() -> int:
    config = cargar_config()
    origin = cargar_origin(config)
    assets = dir_assets(config)
    ruta = dir_raw(config) / "osm_extra" / "zona.osm"
    if not ruta.is_file():
        print("Falta data/raw/osm_extra/zona.osm: ejecuta antes tools/04b_osm_inventario.py")
        return 1
    a_local = lambda e, n: (e - origin["E_centro"], -(n - origin["N_centro"]))  # noqa: E731
    nodos, etq, vias = elementos.lee_osm(ruta, a_local)
    zona = shape({"type": "Polygon", "coordinates": [[
        [-origin["ancho"] / 2, -origin["alto"] / 2], [origin["ancho"] / 2, -origin["alto"] / 2],
        [origin["ancho"] / 2, origin["alto"] / 2], [-origin["ancho"] / 2, origin["alto"] / 2]]]})

    calles = []
    for v in vias:
        tipo = v["tags"].get("highway")
        # Las de tierra (calzadas.SIN_ASFALTAR) no llevan pintura, bordillo ni acera
        if tipo in MEDIA and tipo != "track" and len(v["refs"]) >= 2 and not calzadas_var.sin_asfaltar(v["id"]):
            calles.append({"id": v["id"], "tags": v["tags"], "tipo": tipo, "refs": v["refs"],
                           "linea": LineString([nodos[r] for r in v["refs"]]), "media": MEDIA[tipo]})
    edificios = [shape(f["geometry"]) for f in json.loads((assets / "buildings.geojson").read_text(encoding="utf-8"))["features"]]
    casco = unary_union([e.buffer(DIST_CASCO_M) for e in edificios])

    # En la travesía la calzada incluye el arcén de aparcamiento (como en 11_suelo.py): el
    # bordillo va a MEDIA_TRAVESIA_M del eje y los pasos de cebra cruzan de bordillo a bordillo
    # Calles con aparcamiento a los dos lados: calzada de ancho variable (calzadas.py, como en 11_suelo.py)
    variables = calzadas_var.calzadas_variables([(c["id"], c["linea"], c["tipo"]) for c in calles],
                                                {c["tipo"]: c["media"] for c in calles}, assets, config, origin)
    calzadas = []
    for c in calles:
        cv = variables.get(calzadas_var.id_osm(c["id"]))
        z = cv.calzada() if cv else c["linea"].buffer(c["media"], cap_style="flat")
        if c["tipo"] in TRAVESIA:
            z = z.union(c["linea"].buffer(MEDIA_TRAVESIA_M, cap_style="flat").intersection(casco))
        calzadas.append(z)
    # Esquinas redondeadas: a la calzada de una calle cualquiera, que es de la que sale el bordillo
    redondeo = calzadas_var.esquinas(unary_union([z for z, c in zip(calzadas, calles) if c["tipo"] in CON_BORDILLO]),
                                     [c["linea"] for c in calles], unary_union(edificios))
    calzada = unary_union(calzadas + [redondeo])

    # --- Pasos de cebra
    pasos = []
    for v in vias:
        t = v["tags"]
        if t.get("footway") != "crossing" or t.get("crossing") in CRUCES_SIN_MARCA or len(v["refs"]) < 2 \
                or int(v["id"]) in SIN_PINTAR:
            continue
        senda = LineString([nodos[r] for r in v["refs"]])
        for tramo in lineas(senda.intersection(calzada)):
            if tramo.length < MIN_PASO_M:
                continue
            sin = SIN_PINTAR_AQUI.get(int(v["id"]))
            if sin and tramo.distance(Point(sin)) < 1.0:
                continue
            if int(v["id"]) in PINTADO_EN_PARTE:
                a, b = (tramo.length / 2 + m for m in PINTADO_EN_PARTE[int(v["id"])])
                tramo = substring(tramo, a, b)
            (x0, z0), (x1, z1) = tramo.coords[0], tramo.coords[-1]
            c = tramo.interpolate(0.5, normalized=True)
            paso = {"x": r2(c.x), "z": r2(c.y), "dx": r2((x1 - x0) / tramo.length), "dz": r2((z1 - z0) / tramo.length),
                    "largo": r2(tramo.length)}
            # Badén: OSM no trae ninguno (traffic_calming); por decisión del autor, los pasos de
            # la travesía (carretera dentro del casco) son pasos sobreelevados
            if casco.contains(c) and any(cz.buffer(0.5).contains(c) for cz, cl in zip(calzadas, calles)
                                         if cl["tipo"] in CON_BADEN):
                paso["elevado"] = True
            pasos.append(paso)

    # Hueco de cada paso en la línea de borde: rectángulo a lo ancho de la calzada (más 1 m por
    # fuera) y, a lo largo de la calle, lo que ocupan las franjas (3 m) o la meseta del badén (4 m)
    huecos = []
    for p in pasos:
        ux, uz = p["dx"], p["dz"]
        vx, vz = -uz, ux
        a = p["largo"] / 2 + 1.0
        b = (MESETA_BADEN_M if p.get("elevado") else LARGO_CEBRA_M) / 2 + HOLGURA_HUECO_M
        huecos.append(Polygon([(p["x"] + ux * su * a + vx * sv * b, p["z"] + uz * su * a + vz * sv * b)
                               for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))
    sin_pasos = unary_union(huecos) if huecos else None

    # --- Ejes y bordes
    ejes, bordes = [], []
    for c in calles:
        doble = c["tags"].get("oneway") not in ("yes", "1", "-1")
        dentro = c["linea"].intersection(zona)
        if c["tipo"] in CON_EJE and doble:
            ejes += [coords(l, 2.0) for l in lineas(dentro) if l.length > 4]
        if c["tipo"] in CON_BORDE:
            for lado in (-1, 1):
                d = lado * (c["media"] - 0.25)
                borde = c["linea"].offset_curve(d).intersection(zona)
                if sin_pasos is not None:
                    borde = borde.difference(sin_pasos)
                bordes += [coords(l, 2.0) for l in lineas(borde) if l.length > 1.5]

    # --- Líneas de detención (STOP y ceda el paso)
    datos_el = json.loads((assets / "osm" / "elementos.json").read_text(encoding="utf-8"))
    indice = STRtree([c["linea"] for c in calles])
    detenciones = []
    for s in datos_el.get("senales", []):
        p = Point(s["x"], s["z"])
        i = indice.nearest(p)
        c = calles[i]
        q = nearest_points(c["linea"], p)[0]
        d = c["linea"].project(q)
        a = c["linea"].interpolate(max(0.0, d - 1.0))
        b = c["linea"].interpolate(min(c["linea"].length, d + 1.0))
        tx, tz = b.x - a.x, b.y - a.y
        lt = math.hypot(tx, tz) or 1.0
        tx, tz = tx / lt, tz / lt
        nx, nz = -tz, tx
        # Lado de la señal respecto al eje, y la línea un poco antes del cruce (1 m hacia atrás)
        lado = 1.0 if (s["x"] - q.x) * nx + (s["z"] - q.y) * nz > 0 else -1.0
        hacia_cruce = math.sin(s["rumbo"]) * tx + math.cos(s["rumbo"]) * tz   # la señal mira a los coches
        cx, cz = q.x + tx * hacia_cruce * 1.0, q.y + tz * hacia_cruce * 1.0
        # Hasta el bordillo de ese lado (en las calles de calzada variable, más allá de la media)
        cv = variables.get(calzadas_var.id_osm(c["id"]))
        m = (float(cv.bordillo[0 if lado > 0 else 1][cv.bordillo_en(cx, cz)[3]]) if cv else c["media"]) - 0.2
        doble = c["tags"].get("oneway") not in ("yes", "1", "-1")
        desde = 0.15 if doble else -m
        detenciones.append({"tipo": s["tipo"], "p": [[r2(cx + nx * lado * desde), r2(cz + nz * lado * desde)],
                                                      [r2(cx + nx * lado * m), r2(cz + nz * lado * m)]]})

    # --- Bordillos: contorno de la calzada del casco
    urbanas = unary_union([z for z, c in zip(calzadas, calles) if c["tipo"] in CON_BORDILLO] + [redondeo])
    contorno = urbanas.boundary.intersection(casco).intersection(zona.buffer(-1))
    rebajes = aceras_malla.Rebajes(pasos, LARGO_CEBRA_M)
    bordillos = [aceras_malla.bordillo_con_alto(l.simplify(0.05), rebajes) for l in lineas(contorno) if l.length > 3]

    # --- Losa de las aceras, de esos bordillos a las fachadas
    tiras = list(variables.values())
    for c in calles:
        if c["tipo"] in TRAVESIA and c["linea"].intersects(casco):
            tiras.append(calzadas_var.franja_travesia(c["linea"], MEDIA_TRAVESIA_M, ACERA_SIN_FACHADA_M, assets, config, origin))
    otras = [c["linea"].buffer(c["media"] + ACERA_SIN_FACHADA_M, cap_style="flat") for c in calles
             if c["tipo"] in CON_BORDILLO and c["tipo"] not in TRAVESIA and calzadas_var.id_osm(c["id"]) not in variables]
    acera = unary_union([cv.acera() for cv in tiras] + otras).intersection(casco).intersection(zona.buffer(-1))
    de_tierra = unary_union([LineString([nodos[r] for r in v["refs"]]).buffer(3.2) for v in vias
                             if calzadas_var.sin_asfaltar(v["id"]) and len(v["refs"]) >= 2])
    acera = acera.difference(unary_union(edificios)).difference(de_tierra)
    aceras_malla.crea_losa(assets, acera, calzada, tiras, rebajes)

    salida = {"sistema": "local: x este, z sur (m)", "fuente": "© colaboradores de OpenStreetMap (ODbL)",
              "pasos": pasos, "ejes": ejes, "bordes": bordes, "detenciones": detenciones, "bordillos": bordillos}
    (assets / "osm" / "marcas.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    largo = lambda ls: sum(LineString(l).length for l in ls)  # noqa: E731
    print(f"Pasos de cebra {len(pasos)} (elevados {sum(1 for p in pasos if p.get('elevado'))}) · ejes {largo(ejes):.0f} m · bordes {largo(bordes):.0f} m · "
          f"líneas de detención {len(detenciones)} · bordillos {largo([[p[:2] for p in b] for b in bordillos]):.0f} m")
    return 0


if __name__ == "__main__":
    sys.exit(main())
