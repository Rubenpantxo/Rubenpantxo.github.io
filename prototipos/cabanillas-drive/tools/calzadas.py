"""Calzada de ancho variable para todas las calles del pueblo, común a 11_suelo.py (asfalto,
acera y bordillo nítido), 16_marcas_viales.py (bordillos y pasos) y la recolocación de coches
aparcados, farolas y árboles.

Con la media calzada fija por tipo de vía (3 m en las calles) las aceras salían el doble de anchas
que las de verdad y los coches aparcados quedaban encima (Rubén, 2026-12-19): la calzada llega
ahora hasta `acera` metros de las fachadas, tapias y vallas de cada lado (ACERA_M, salvo las
calles de AJUSTES), y la acera rellena ese hueco hasta ellas. Los huecos cortos sin fachada
(bocacalles, portales) toman el ancho de los lados; donde no hay nada cerca en un tramo largo
(campo, solares) se queda la media calzada normal.
"""
from __future__ import annotations

import importlib
import json
import math

import numpy as np
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString, MultiLineString, Point, Polygon, shape
from shapely.ops import unary_union

from comun import dir_raw

# Calle (id de OSM) → ancho de acera a cada lado [izquierda, derecha] según el sentido de la vía.
# San Isidro va de oeste a este: izquierda = sur, derecha = norte (la acera norte llega hasta el
# borde de fuera de los alcorques de los árboles de bola, 2 m desde las vallas)
AJUSTES = {
    "314836559": {"nombre": "Calle San Isidro", "acera": [1.8, 2.0]},
}
# Acera de las demás calles del casco: la de Cabanillas, de bordillo a fachada (Rubén, 2026-12-19:
# las de 1,8 m más el hueco hasta las casas eran demasiado anchas)
ACERA_M = 1.3
TIPOS_VARIABLES = {"secondary", "tertiary", "residential", "unclassified", "living_street"}
MAX_ENSANCHE_M = 5.0          # la calzada no crece más que esto sobre la media del tipo de vía
HUECO_RELLENO_M = 18.0        # huecos sin fachada más cortos: se rellenan con los lados
PASO_M = 1.0
ALCANCE_M = 14.0
MARGEN_COCHE_M = 0.25
MAX_DESPLAZAMIENTO_M = 2.5


def id_osm(valor):
    return str(valor).lstrip("w")


def obstaculos(assets, config, origin):
    """Fachadas, parcelas y tapias: edificios del Catastro, casas de OSM y muros.json."""
    geoms = [shape(f["geometry"]) for f in json.loads((assets / "buildings.geojson").read_text(encoding="utf-8"))["features"]]
    ruta = assets / "muros.json"
    if ruta.is_file():
        for m in json.loads(ruta.read_text(encoding="utf-8"))["muros"]:
            if m.get("h", 0) >= 0.5 and len(m["p"]) >= 2:
                geoms.append(LineString(m["p"]).buffer(0.1))
    osm = dir_raw(config) / "osm_extra" / "zona.osm"
    if osm.is_file():
        el = importlib.import_module("15_osm_elementos")
        a_local = lambda e, n: (e - origin["E_centro"], -(n - origin["N_centro"]))  # noqa: E731
        nodos, _, vias = el.lee_osm(osm, a_local)
        for v in vias:
            if "building" in v["tags"] and len(v["refs"]) >= 4:
                pol = Polygon([nodos[r] for r in v["refs"]])
                if pol.is_valid and pol.area < 2000:
                    geoms.append(pol)
    return geoms


def _suaviza(v, base, ventana_min, ventana_med, ventana_media):
    v = np.where(np.isnan(v), np.inf, v)
    v = ndimage.minimum_filter1d(v, ventana_min, mode="nearest")
    v = np.where(np.isinf(v), base, v)
    v = ndimage.median_filter(v, ventana_med, mode="nearest")
    return ndimage.uniform_filter1d(v, ventana_media, mode="nearest")


def _rellena_huecos(v, maximo):
    """Rellena los tramos NaN de hasta `maximo` muestras interpolando entre sus extremos (en los
    bordes del array, con el valor más cercano)."""
    v = v.copy()
    n = len(v)
    i = 0
    while i < n:
        if not np.isnan(v[i]):
            i += 1
            continue
        j = i
        while j < n and np.isnan(v[j]):
            j += 1
        if j - i <= maximo and (i > 0 or j < n):
            a = v[i - 1] if i > 0 else v[j]
            b = v[j] if j < n else v[i - 1]
            v[i:j] = np.linspace(a, b, j - i + 2)[1:-1]
        i = j
    return v


class CalzadaVariable:
    def __init__(self, linea, media, acera, geoms):
        self.linea = linea
        self.media = media
        n = max(2, int(math.ceil(linea.length / PASO_M)) + 1)
        self.s = np.linspace(0, linea.length, n)
        pts = [linea.interpolate(s) for s in self.s]
        self.p = np.array([[q.x, q.y] for q in pts])
        t = np.gradient(self.p, axis=0)
        t /= np.linalg.norm(t, axis=1, keepdims=True)
        self.normal = np.stack([-t[:, 1], t[:, 0]], axis=1)       # izquierda del sentido de la vía
        arbol = geoms if isinstance(geoms, STRtree) else STRtree(geoms)
        geoms = arbol.geometries
        self.bordillo = []
        self.fachada = []
        for k, lado in enumerate((1, -1)):
            f = np.full(n, np.nan)
            for i in range(n):
                a = self.p[i]
                b = a + self.normal[i] * lado * ALCANCE_M
                rayo = LineString([a, b])
                for j in arbol.query(rayo):
                    g = geoms[j]
                    cruce = rayo.intersection(g)
                    if not cruce.is_empty:
                        d = Point(a).distance(cruce)
                        if d > media * 0.8 and (np.isnan(f[i]) or d < f[i]):
                            f[i] = d
            f = _rellena_huecos(f, int(HUECO_RELLENO_M / PASO_M))
            fach = _suaviza(f, np.nan, 5, 1, 1)
            borde = np.clip(np.where(np.isnan(f), media, f - acera[k]), media, media + MAX_ENSANCHE_M)
            borde = _suaviza(np.where(np.isnan(f), np.nan, borde), media, 5, 13, 7)
            borde = np.maximum(borde, media)
            self.bordillo.append(borde)
            self.fachada.append(np.where(np.isnan(fach), borde + acera[k], np.maximum(fach, borde + 0.3)))

    def _franja(self, lado, d0, d1):
        k = 0 if lado > 0 else 1
        a = self.p + self.normal * lado * d0[:, None]
        b = self.p + self.normal * lado * d1[:, None]
        pol = Polygon(np.vstack([a, b[::-1]]))
        return pol if pol.is_valid else pol.buffer(0)

    def calzada(self):
        cero = np.zeros(len(self.s))
        return unary_union([self._franja(1, cero, self.bordillo[0]), self._franja(-1, cero, self.bordillo[1])])

    def acera(self):
        return unary_union([self._franja(1, self.bordillo[0], self.fachada[0]), self._franja(-1, self.bordillo[1], self.fachada[1])])

    def bordillo_en(self, x, z):
        """(lado, distancia al eje, bordillo de ese lado) en el punto más cercano del eje."""
        q = Point(x, z)
        s = self.linea.project(q)
        i = int(np.clip(round(s / (self.s[1] - self.s[0])), 0, len(self.s) - 1))
        d = np.array([x, z]) - self.p[i]
        lateral = float(d @ self.normal[i])
        lado = 1 if lateral > 0 else -1
        return lado, abs(lateral), float(self.bordillo[0 if lado > 0 else 1][i]), i


def calzadas_variables(calles, medias, assets, config, origin):
    """{id: CalzadaVariable} para las calles de AJUSTES y las de TIPOS_VARIABLES presentes en
    `calles` (lista de (id, LineString, tipo))."""
    elegidas = [(i, l, t) for i, l, t in calles if id_osm(i) in AJUSTES or t in TIPOS_VARIABLES]
    if not elegidas:
        return {}
    geoms = STRtree(obstaculos(assets, config, origin))
    salida = {}
    ensanches = []
    for i, linea, tipo in elegidas:
        ajuste = AJUSTES.get(id_osm(i))
        cv = CalzadaVariable(linea, medias.get(tipo, 3.0), ajuste["acera"] if ajuste else [ACERA_M, ACERA_M], geoms)
        salida[id_osm(i)] = cv
        ensanches += [b - cv.media for b in cv.bordillo]
        if ajuste:
            print(f"  calzada variable {ajuste['nombre']}: bordillo {cv.bordillo[0].min():.1f}–{cv.bordillo[0].max():.1f} m (izq.), "
                  f"{cv.bordillo[1].min():.1f}–{cv.bordillo[1].max():.1f} m (der.)")
    ensanche = np.concatenate(ensanches)
    print(f"  calzada variable en {len(salida)} calles: ensanche medio {ensanche.mean():.2f} m por lado "
          f"(máx. {ensanche.max():.1f} m)")
    return salida


def recoloca_coches(assets, variables):
    """Mete en la calzada los coches aparcados que pisaban la acera de esas calles (desplaza el
    coche hacia el eje hasta MARGEN_COCHE_M del bordillo). Idempotente."""
    ruta = assets / "coches_aparcados.json"
    if not variables or not ruta.is_file():
        return 0
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    movidos = 0
    for c in datos["coches"]:
        for cv in variables.values():
            if cv.linea.distance(Point(c["x"], c["z"])) > 8:
                continue
            lado, d, borde, i = cv.bordillo_en(c["x"], c["z"])
            # medio ancho del coche medido a lo ancho de la calle (según su rumbo)
            n = cv.normal[i]
            fx, fz = math.sin(c["rumbo"]), math.cos(c["rumbo"])
            ancho = abs(fx * n[0] + fz * n[1]) * c["largo"] / 2 + abs(-fz * n[0] + fx * n[1]) * c["ancho"] / 2
            exceso = d + ancho - (borde - MARGEN_COCHE_M)
            # Arrimado al bordillo (hacia dentro si pisaba la acera, hacia fuera si quedaba
            # separado). Más de MAX_DESPLAZAMIENTO_M: está en un vado o un patio (o el eje de
            # OSM va descentrado), o circulando por el centro; se deja donde lo vio la foto
            if abs(exceso) > 0.02 and abs(exceso) <= MAX_DESPLAZAMIENTO_M and d > ancho:
                c["x"] = round(c["x"] - n[0] * lado * exceso, 2)
                c["z"] = round(c["z"] - n[1] * lado * exceso, 2)
                movidos += 1
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  coches aparcados metidos en la calzada: {movidos}")
    return movidos


MAX_APARTA_M = 3.5            # más lejos dentro de la calzada no se aparta (plaza, mediana, isleta)


def recoloca_en_acera(assets, variables, calzada=None):
    """Con la calzada más ancha, lo que estaba en la franja que antes era acera (farolas y árboles
    del LiDAR, señales de STOP y ceda) se aparta hacia fuera hasta la acera nueva: las farolas a
    0,35 m del bordillo, los árboles a 0,6 m (alcorque) y las señales a 0,4 m. Idempotente."""
    if not variables:
        return 0
    lista = list(variables.values())
    indice = STRtree([cv.linea for cv in lista])

    def aparta(x, z, margen):
        # En las esquinas, al salir de una calle puede caer en la de al lado: hasta 3 pasos
        q = None
        for _ in range(3):
            r = aparta_una(*(q or (x, z)), margen)
            if r is None:
                break
            q = r
        return q

    def aparta_una(x, z, margen):
        p = Point(x, z)
        if calzada is not None and not calzada.contains(p):
            return None
        for k in indice.query(p.buffer(12.0)):
            cv = lista[k]
            if cv.linea.distance(p) > 12.0:
                continue
            lado, d, borde, i = cv.bordillo_en(x, z)
            falta = borde + margen - d
            # Solo lo que está en la calzada nueva y cerca de su bordillo (no en mitad de la calle)
            if 0.02 < falta <= MAX_APARTA_M and d > cv.media * 0.5:
                n = cv.normal[i] * lado
                return round(x + n[0] * falta, 2), round(z + n[1] * falta, 2)
        return None

    movidos = {}
    ruta = assets / "farolas.json"
    if ruta.is_file():
        datos = json.loads(ruta.read_text(encoding="utf-8"))
        n = 0
        for f in datos["farolas"]:
            q = aparta(f["x"], f["z"], 0.35)
            if q:
                f["x"], f["z"] = q
                n += 1
        ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        movidos["farolas"] = n
    ruta = assets / "arboles.json"
    if ruta.is_file():
        datos = json.loads(ruta.read_text(encoding="utf-8"))
        n = 0
        for a in datos["arboles"]:
            q = aparta(a[0], a[1], 0.6)
            if q:
                a[0], a[1] = q
                n += 1
        ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        movidos["árboles"] = n
    ruta = assets / "osm" / "elementos.json"
    if ruta.is_file():
        datos = json.loads(ruta.read_text(encoding="utf-8"))
        n = 0
        for s in datos.get("senales", []):
            q = aparta(s["x"], s["z"], 0.4)
            if q:
                s["x"], s["z"] = q
                n += 1
        ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        movidos["señales"] = n
    print("  apartados a la acera nueva: " + ", ".join(f"{v} {k}" for k, v in movidos.items()))
    return movidos


def guarda_aceras(assets, variables):
    """<assets>/osm/aceras.json para los peatones (src/juego/peatones.js): por calle, en cada tramo
    entre dos vértices de su línea y a cada lado [izquierda, derecha], la distancia del eje al centro
    de la acera (mediana del tramo)."""
    calles = {}
    for i, cv in variables.items():
        coords = list(cv.linea.coords)
        hitos = np.concatenate([[0.0], np.cumsum([math.dist(a, b) for a, b in zip(coords[:-1], coords[1:])])])
        lados = []
        for k in (0, 1):
            centro = (cv.bordillo[k] + cv.fachada[k]) / 2
            lados.append([round(float(np.median(centro[(cv.s >= a - 0.5) & (cv.s <= b + 0.5)])), 2)
                          for a, b in zip(hitos[:-1], hitos[1:])])
        calles[i] = lados
    (assets / "osm" / "aceras.json").write_text(json.dumps({
        "sistema": "por calle (id de OSM): [izquierda, derecha] según el sentido de la línea; por tramo entre "
                   "vértices, distancia del eje al centro de la acera (m)",
        "calles": calles}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  aceras.json: {len(calles)} calles")
