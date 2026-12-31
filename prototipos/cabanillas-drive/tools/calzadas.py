"""Calzada de ancho variable para todas las calles del pueblo, común a 11_suelo.py (asfalto,
acera y bordillo nítido), 16_marcas_viales.py (bordillos y pasos) y la recolocación de coches
aparcados, farolas y árboles.

Con la media calzada fija por tipo de vía (3 m en las calles) las aceras salían el doble de anchas
que las de verdad y los coches aparcados quedaban encima (Rubén, 2026-12-19): la calzada llega
ahora hasta `acera` metros de las fachadas, tapias y vallas de cada lado (ACERA_M, salvo las
calles de AJUSTES), y la acera rellena ese hueco hasta ellas. Ese ancho se mide en la
ortofoto donde se ve (mide_acera). Los huecos cortos sin fachada
(bocacalles, portales) toman el ancho de los lados; donde no hay nada cerca en un tramo largo
(campo, solares) se queda la media calzada normal.
"""
from __future__ import annotations

import importlib
import json
import math
import warnings

import numpy as np
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString, MultiLineString, Point, Polygon, shape
from shapely.ops import unary_union

from comun import RAIZ, dir_processed, dir_raw

# Calle (id de OSM) → ancho de acera a cada lado [izquierda, derecha] según el sentido de la vía.
# San Isidro va de oeste a este: izquierda = sur, derecha = norte (la acera norte llega hasta el
# borde de fuera de los alcorques de los árboles de bola, 2 m desde las vallas)
AJUSTES = {
    "314836559": {"nombre": "Calle San Isidro", "acera": [1.8, 2.0]},
}
# Acera de las demás calles del casco: la de Cabanillas, de bordillo a fachada (Rubén, 2026-12-19:
# las de 1,8 m más el hueco hasta las casas eran demasiado anchas)
ACERA_M = 1.3
# Ancho de cada acera medido en la ortofoto (mide_acera): el cemento se ve como una franja más clara
# que el asfalto. Donde no se distingue (sombra, coches, copas) vale lo medido en el resto de ese lado
# de la calle, y si apenas se ve, ACERA_M
ACERA_MEDIDA_M = (0.8, 3.2)
# Bordillos medidos a mano en dos fotos distintas (la PNOA y la de Google Maps): mandan sobre todo lo demás
MEDIDAS = RAIZ / "tools" / "aceras_medidas.json"
HUECO_MEDIDAS_M = 60.0        # entre dos tramos medidos más cercanos que esto, el bordillo va de uno a otro
SIGUE_MEDIDA_M = 15.0         # lo que sigue recto después del último tramo medido
EMPALME_M = 8.0               # y lo que tarda en volver al bordillo calculado
SALTO_MIN = 9.0               # luminancia (0–255) que ha de bajar de la acera a la calzada
OSCURO = 105.0                # por debajo es sombra, coche o árbol: no cuenta
VER_MIN = 0.25                # parte del lado en que ha de verse para fiarse de su mediana
# Calles de OSM que en la ortofoto (PNOA) son de tierra o zahorra, miradas una a una (2026-12-23): sin
# asfalto, bordillo ni acera. La Calle del Canal, además, es surface=unpaved en OSM
SIN_ASFALTAR = {
    "666973940": "Polígono Ganadero", "666973943": "Polígono Ganadero",
    "314837584": "Travesía Cañada de los Roncaleses", "1431146189": "Travesía Cañada de los Roncaleses",
    "317362526": "Calle Jai Alai (naves)", "1428958660": "Calle Jai Alai (salida al campo)",
    "666973942": "Calle Caballeros de Jerusalén (naves)", "1426811001": "Calle San Isidro (naves)",
    "1431146191": "Calle San Isidro (naves)", "317360367": "Calle del Canal", "1433831404": "Calle del Canal",
}
TIPOS_VARIABLES = {"secondary", "tertiary", "residential", "unclassified", "living_street"}
MAX_ENSANCHE_M = 5.0          # la calzada no crece más que esto sobre la media del tipo de vía
HUECO_RELLENO_M = 18.0        # huecos sin fachada más cortos: se rellenan con los lados
SIGUE_M = 60.0                # lo que sigue el bordillo la línea de la última fachada de su manzana
PASO_M = 1.0
ALCANCE_M = 14.0
HUECO_BORDILLO_M = 0.12       # de las ruedas al bordillo
COCHE_ANCHO_M = 1.9           # carrocería, sin retrovisores
MAX_DESPLAZAMIENTO_M = 2.5
COCHES_FILA_MIN = 3           # coches de un lado de la calle para fiarse de dónde dejan el bordillo
CIRCULA_M = 1.0               # en la foto, más separado del bordillo que esto: iba circulando
RADIO_ESQUINA_M = 1.5         # redondeo del bordillo en las esquinas de las bocacalles
CRUCE_M = 4.5                 # a cada lado del eje de una bocacalle ya no hay fachada que medir
PASO_MIN_M = 3.2              # entre coches aparcados enfrente, como poco: un carril


def id_osm(valor):
    return str(valor).lstrip("w")


def sin_asfaltar(valor):
    return id_osm(valor) in SIN_ASFALTAR


def luz_ortofoto(config, origin):
    """Luminancia de la ortofoto de la zona y sus píxeles por metro, o None si no está."""
    ruta = dir_processed(config) / "orto_mosaico.tif"
    if not ruta.is_file():
        print("  (sin orto_mosaico.tif: aceras de ancho fijo)")
        return None
    import rasterio
    with rasterio.open(ruta) as r:
        rgb = r.read([1, 2, 3]).astype(np.float32)
    return np.tensordot(np.array([0.2126, 0.7152, 0.0722], np.float32), rgb, 1), rgb.shape[2] / origin["ancho"]


def mide_acera(luz, origin, p, normal, fachada, por_defecto):
    """Ancho de la acera (m) en cada punto p del eje hacia «normal», y en qué parte del lado se ve."""
    foto, px_m = luz
    paso = 0.125
    d = np.arange(0, 14, paso)
    x = p[:, 0] + normal[:, 0] * d[:, None]
    z = p[:, 1] + normal[:, 1] * d[:, None]
    perfil = ndimage.map_coordinates(foto, [(z + origin["alto"] / 2) * px_m - 0.5, (x + origin["ancho"] / 2) * px_m - 0.5], order=1)
    perfil[perfil < OSCURO] = np.nan
    n = len(p)
    ancho = np.full(n, np.nan)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)      # columnas sin ningún dato
        for i in range(n):
            if np.isnan(fachada[i]):
                continue
            trozo = perfil[:, max(0, i - 5):i + 6]            # 5 m a cada lado, a lo largo de la calle
            m = np.where(np.isfinite(trozo).mean(axis=1) < 0.35, np.nan, np.nanmedian(trozo, axis=1))
            mejor = SALTO_MIN
            for q in range(int(max(2.2, fachada[i] - ACERA_MEDIDA_M[1]) / paso), int(min(13, fachada[i] - 0.5) / paso)):
                dentro, fuera = m[max(0, q - 10):q - 1], m[q + 1:q + 6]
                if np.isfinite(dentro).sum() < 6 or np.isfinite(fuera).sum() < 4:
                    continue
                salto = np.nanmean(fuera) - np.nanmean(dentro)
                if salto > mejor:
                    mejor, ancho[i] = salto, fachada[i] - d[q]
    visto = np.isfinite(ancho)
    general = float(np.clip(np.median(ancho[visto]), *ACERA_MEDIDA_M)) if visto.mean() >= VER_MIN else por_defecto
    # Mediana de lo visto a menos de 10 m; sin al menos 5 medidas, la del lado entero
    salida = np.full(n, general)
    for i in range(n):
        cerca = ancho[max(0, i - 10):i + 11]
        cerca = cerca[np.isfinite(cerca)]
        if visto.mean() >= VER_MIN and len(cerca) >= 5:
            salida[i] = np.clip(np.median(cerca), *ACERA_MEDIDA_M)
    return salida, float(visto.mean())


def obstaculos(assets, config, origin, repetidas=True):
    """Fachadas, parcelas y tapias: edificios del Catastro, casas de OSM y muros.json. Con repetidas=False,
    sin las casas de OSM que ya están en el Catastro: su contorno es el del tejado, que vuela medio metro
    sobre la acera y no se dibuja en el juego."""
    geoms = [shape(f["geometry"]) for f in json.loads((assets / "buildings.geojson").read_text(encoding="utf-8"))["features"]]
    catastro = STRtree(geoms[:])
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
                if not pol.is_valid or pol.area >= 2000:
                    continue
                if not repetidas and sum(pol.intersection(catastro.geometries[j]).area
                                         for j in catastro.query(pol)) > 0.5 * pol.area:
                    continue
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
    def __init__(self, linea, media, acera, geoms, luz=None, origin=None, cruces=(), otras=()):
        """cruces: [(s, lados)] de las bocacalles, con los lados (1 izquierda, -1 derecha) a los que sale la
        otra calle. El bordillo de cada manzana se mide por separado: al suavizarlo de seguido, el ancho de una
        manzana se metía en la siguiente y la acera salía en pico por la esquina (Rubén, 2026-12-24).
        otras: ejes de las calles de alrededor, para no comerse la isleta que las separa de esta."""
        self.linea = linea
        self.media = media
        self.cruces = list(cruces)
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
        self.sin_fachada = []         # puntos sin nada enfrente: ahí «fachada» es bordillo + acera
        self.manzanas = []            # cortes de cada lado en manzanas (índices de s)
        self.ancho = []               # de cada acera (m), por punto
        self.visto = []               # en qué parte del lado se ha podido medir en la foto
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
            aqui = [c for c, lados in self.cruces if lado in lados]
            for c in aqui:
                f[np.abs(self.s - c) < CRUCE_M] = np.nan
            cortes = [0] + sorted({int(np.searchsorted(self.s, c)) for c in aqui} - {0, n}) + [n]
            ancho = np.full(n, float(acera[k]))
            borde, fach = np.full(n, np.nan), np.full(n, np.nan)
            vistos = 0.0
            for i0, i1 in zip(cortes[:-1], cortes[1:]):
                m = slice(i0, i1)
                fm = _rellena_huecos(f[m], int(HUECO_RELLENO_M / PASO_M))
                fach[m] = _suaviza(fm, np.nan, 5, 1, 1)
                if luz is not None:
                    ancho[m], visto = mide_acera(luz, origin, self.p[m], self.normal[m] * lado, fm, acera[k])
                    vistos += visto * (i1 - i0) / n
                if np.isnan(fm).all():
                    continue                      # manzana sin fachadas: sigue la línea de las de al lado
                bm = np.clip(fm - ancho[m], media, media + MAX_ENSANCHE_M)
                # Un parque o un solar en la misma manzana: el bordillo sigue la línea de la fachada más cercana
                con = np.flatnonzero(~np.isnan(bm))
                cerca = con[np.abs(np.arange(len(bm))[:, None] - con[None]).argmin(axis=1)]
                bm = np.where(np.abs(cerca - np.arange(len(bm))) * PASO_M <= SIGUE_M, bm[cerca], np.nan)
                for i in np.flatnonzero(np.isnan(fm) & ~np.isnan(bm)):
                    a = self.p[i0 + i]
                    rayo = LineString([a, a + self.normal[i0 + i] * lado * (bm[i] + 7.0)])
                    if any(rayo.crosses(l) for l in otras):
                        bm[i] = np.nan
                bm = _suaviza(bm, media, 5, 13, 7)
                borde[m] = np.maximum(bm, media)
            self.manzanas.append(cortes)
            tramos = [slice(i0, i1) for i0, i1 in zip(cortes[:-1], cortes[1:])]
            hechos = [None if np.isnan(borde[m]).all() else float(np.median(borde[m])) for m in tramos]
            for q, m in enumerate(tramos):
                if hechos[q] is None:
                    lados = [h for h in (hechos[q - 1] if q else None, hechos[q + 1] if q + 1 < len(tramos) else None)
                             if h is not None]
                    borde[m] = min(lados) if len(lados) == 2 else media
            self.ancho.append(ancho)
            self.visto.append(vistos)
            self.bordillo.append(borde)
            self.sin_fachada.append(np.isnan(fach))
            self.fachada.append(np.where(np.isnan(fach), borde + ancho, np.maximum(fach, borde + 0.3)))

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


def bocacalles(linea, otras):
    """[(s, lados)] de los cruces de «linea» con otras calles: a qué lados (1 izquierda, -1 derecha) sale la otra."""
    cruces = []
    for otra in otras:
        if otra.equals(linea) or linea.distance(otra) > 0.5:
            continue
        toca = linea.intersection(otra.buffer(0.5))
        for g in getattr(toca, "geoms", [toca]):
            if g.is_empty or g.length > 8:                    # la misma calle, partida en dos vías
                continue
            s = linea.project(g.centroid)
            a, b = linea.interpolate(max(0.0, s - 2)), linea.interpolate(min(linea.length, s + 2))
            q = linea.interpolate(s)
            t = np.array([b.x - a.x, b.y - a.y])
            t /= np.linalg.norm(t)
            lados = set()
            aro = otra.intersection(q.buffer(12.0).boundary)
            for r in getattr(aro, "geoms", [aro]):
                if r.is_empty:
                    continue
                v = np.array([r.centroid.x - q.x, r.centroid.y - q.y])
                lateral = float(-t[1] * v[0] + t[0] * v[1])
                if abs(lateral) > 6.0:                        # sale de lado, no en la misma dirección
                    lados.add(1 if lateral > 0 else -1)
            if lados:
                en_punta = s < 1.0 or s > linea.length - 1.0
                cruces.append((float(s), {1, -1} if en_punta else lados))
    return sorted(cruces, key=lambda c: c[0])


def esquinas(calzada, lineas, edificios):
    """Trozos que redondean las esquinas de las bocacalles (y quitan los picos de acera más estrechos que
    2 × RADIO_ESQUINA_M que quedan entre dos bordillos)."""
    puntos = []
    indice = STRtree(lineas)
    for l in lineas:
        for s, _ in bocacalles(l, [lineas[j] for j in indice.query(l.buffer(1.0))]):
            puntos.append(l.interpolate(s).buffer(16.0))
    if not puntos:
        return Polygon()
    # Sin tapar las isletas, que son huecos dentro del asfalto
    isletas = [Polygon(h) for g in getattr(calzada, "geoms", [calzada]) for h in g.interiors if Polygon(h).area < 600]
    edificios = unary_union([edificios.buffer(0.3)] + isletas)
    cerrada = calzada.buffer(RADIO_ESQUINA_M).buffer(-RADIO_ESQUINA_M)
    trozos = cerrada.difference(calzada).intersection(unary_union(puntos)).difference(edificios)
    # Solo superficies: dos bordillos que se tocan dejan alguna línea suelta, que no tiene contorno
    return unary_union([g for g in getattr(trozos, "geoms", [trozos]) if g.geom_type == "Polygon"])


def calzadas_variables(calles, medias, assets, config, origin):
    """{id: CalzadaVariable} para las calles de AJUSTES y las de TIPOS_VARIABLES presentes en
    `calles` (lista de (id, LineString, tipo))."""
    elegidas = [(i, l, t) for i, l, t in calles if id_osm(i) in AJUSTES or t in TIPOS_VARIABLES]
    if not elegidas:
        return {}
    geoms = STRtree(obstaculos(assets, config, origin))
    fachadas = STRtree(obstaculos(assets, config, origin, repetidas=False))      # para las calles medidas a mano
    comprobadas = json.loads(MEDIDAS.read_text(encoding="utf-8"))["vias"]
    luz = luz_ortofoto(config, origin)
    salida = {}
    medidas = []
    todas = [l for _, l, _ in calles]
    indice = STRtree(todas)
    for i, linea, tipo in elegidas:
        ajuste = AJUSTES.get(id_osm(i))
        cerca = [todas[j] for j in indice.query(linea.buffer(20.0)) if not todas[j].equals(linea)]
        cv = CalzadaVariable(linea, medias.get(tipo, 3.0), ajuste["acera"] if ajuste else [ACERA_M, ACERA_M],
                             fachadas if id_osm(i) in comprobadas else geoms,
                             None if ajuste or sin_asfaltar(i) else luz, origin,
                             bocacalles(linea, cerca), [l.difference(linea.buffer(0.6)) for l in cerca])
        salida[id_osm(i)] = cv
        medidas += [np.median(a) for a, v in zip(cv.ancho, cv.visto) if v >= VER_MIN]
        if ajuste:
            print(f"  calzada variable {ajuste['nombre']}: bordillo {cv.bordillo[0].min():.1f}–{cv.bordillo[0].max():.1f} m (izq.), "
                  f"{cv.bordillo[1].min():.1f}–{cv.bordillo[1].max():.1f} m (der.)")
    ajusta_con_coches(assets, salida)
    aplica_medidas(salida, comprobadas)
    ensanches = [b - cv.media for cv in salida.values() for b in cv.bordillo]
    ensanche = np.concatenate(ensanches)
    print(f"  calzada variable en {len(salida)} calles: ensanche medio {ensanche.mean():.2f} m por lado "
          f"(máx. {ensanche.max():.1f} m)")
    if medidas:
        print(f"  aceras medidas en la ortofoto en {len(medidas)} lados de calle: {min(medidas):.1f}–{max(medidas):.1f} m "
              f"(mediana {np.median(medidas):.1f} m)")
    return salida


def franja_travesia(linea, media, acera, assets, config, origin):
    """Aceras de la travesía: el bordillo va a distancia fija del eje («media», con el arcén de
    aparcamiento) y la acera llega hasta las fachadas, o mide «acera» donde no las hay."""
    cv = CalzadaVariable(linea, media, [acera, acera], STRtree(obstaculos(assets, config, origin)))
    for k in (0, 1):
        cv.fachada[k] = np.clip(cv.fachada[k], media + 0.3, media + 4.0)
        cv.bordillo[k] = np.full(len(cv.s), float(media))
    return cv


def aplica_medidas(variables, medidas):
    """Lleva el bordillo a donde está de verdad en los tramos de MEDIDAS, en línea recta de un tramo a otro."""
    puestos = 0.0
    for i, via in medidas.items():
        cv = variables.get(i)
        if cv is None:
            continue
        for k, lado in enumerate("ID"):
            tramos = via[lado]
            if not tramos:
                continue
            s = np.array([m for t in tramos for m in t[:2]], float)
            medido = np.interp(cv.s, s, [t[2] for t in tramos for _ in (0, 1)])
            acera = np.interp(cv.s, s, [t[3] for t in tramos for _ in (0, 1)])
            # Peso de lo medido: 1 en los tramos y en los huecos cortos, y baja a 0 en el empalme
            zonas = [list(tramos[0][:2])]
            for a, b, *_ in tramos[1:]:
                if a - zonas[-1][1] <= HUECO_MEDIDAS_M:
                    zonas[-1][1] = b
                else:
                    zonas.append([a, b])
            lejos = np.min([np.maximum(np.maximum(a - cv.s, cv.s - b), 0) for a, b in zonas], axis=0)
            peso = np.clip(1 - (lejos - SIGUE_MEDIDA_M) / EMPALME_M, 0, 1)
            borde = peso * medido + (1 - peso) * cv.bordillo[k]
            sin = cv.sin_fachada[k]
            ancho = np.where(sin, peso * acera + (1 - peso) * cv.ancho[k], cv.fachada[k] - borde)
            # Donde la fachada del juego sale más de lo que dice la foto, no se come la acera
            corto = ~sin & (peso > 0) & (ancho < ACERA_MEDIDA_M[0])
            borde = np.where(corto, np.maximum(cv.fachada[k] - ACERA_MEDIDA_M[0], cv.media * 0.8), borde)
            cv.fachada[k] = np.where(sin, borde + ancho, np.maximum(cv.fachada[k], borde + 0.3))
            cv.bordillo[k] = borde
            cv.ancho[k] = cv.fachada[k] - borde
            puestos += float((peso == 1).sum()) * PASO_M
    print(f"  bordillo medido a mano en {puestos:.0f} m de acera")


def coches_de_la_foto(datos):
    """Todos los coches que vio la ortofoto, en su orden y en su sitio de la foto, también los que el juego
    no pone («descartados»)."""
    coches = datos["coches"] + datos.pop("descartados", [])
    for k, c in enumerate(coches):
        c.setdefault("n", k)
        c.setdefault("foto", [c["x"], c["z"], c["rumbo"]])
        c["x"], c["z"], c["rumbo"] = c["foto"]
    return sorted(coches, key=lambda c: c["n"])


def en_linea_con(c, lista):
    """(calle, lado, distancia al eje, punto de la calle, sentido) de la calle a la que va paralelo el
    coche, o None."""
    p = Point(c["x"], c["z"])
    mejor, cerca = None, 8.0
    for cv in lista:
        dist = cv.linea.distance(p)
        if dist > cerca:
            continue
        lado, d, _, i = cv.bordillo_en(c["x"], c["z"])
        n = cv.normal[i]
        coseno = math.sin(c["rumbo"]) * n[1] - math.cos(c["rumbo"]) * n[0]
        if abs(coseno) > math.cos(math.radians(25)):
            mejor, cerca = (cv, lado, d, i, 1 if coseno > 0 else -1), dist
    return mejor


def ajusta_con_coches(assets, variables):
    """Los coches en fila dicen dónde está el bordillo: si en un lado de la calle la foto los ve todos
    metidos en la acera (o separados de ella), la acera medida no es la real (en sombra se confunde con la
    fachada o con un antejardín) y el bordillo se lleva al costado de los coches."""
    ruta = assets / "coches_aparcados.json"
    if not ruta.is_file():
        return
    lados = {}
    lista = [cv for i, cv in variables.items() if i not in AJUSTES]
    for c in coches_de_la_foto(json.loads(ruta.read_text(encoding="utf-8"))):
        m = en_linea_con(c, lista)
        if m:
            cv, lado, d, i, _ = m
            falta = d + COCHE_ANCHO_M / 2 + HUECO_BORDILLO_M - cv.bordillo[0 if lado > 0 else 1][i]
            if -1.3 < falta < 1.8:               # más lejos: circulando, en un vado o en batería
                lados.setdefault((id(cv), lado), (cv, []))[1].append((i, falta))
    cambios = []
    for (_, lado), (cv, medidas) in lados.items():
        if len(medidas) < COCHES_FILA_MIN:
            continue
        k = 0 if lado > 0 else 1
        general = float(np.median([f for _, f in medidas]))
        corre = np.full(len(cv.s), general)
        for i in range(len(cv.s)):
            cerca = [f for j, f in medidas if abs(cv.s[j] - cv.s[i]) < 30]
            if len(cerca) >= COCHES_FILA_MIN:
                corre[i] = np.median(cerca)
        corre = np.where(np.abs(corre) < 0.25, 0, corre)      # menos que eso es error de la foto
        for i0, i1 in zip(cv.manzanas[k][:-1], cv.manzanas[k][1:]):
            corre[i0:i1] = ndimage.uniform_filter1d(corre[i0:i1], 15, mode="nearest")
        # Sin fachada cerca, el ancho de «fachada» es solo el de la acera por defecto: se mueve con el bordillo
        acera = cv.fachada[k] - cv.bordillo[k]
        nuevo = np.maximum(cv.bordillo[k] + corre, cv.media * 0.8)
        nuevo = np.minimum(nuevo, np.maximum(cv.fachada[k] - ACERA_MEDIDA_M[0], cv.bordillo[k]))
        cambios.append(float(np.median(nuevo - cv.bordillo[k])))
        cv.bordillo[k] = nuevo
        cv.ancho[k] = np.minimum(acera, cv.fachada[k] - nuevo)
    movidos = [c for c in cambios if abs(c) > 0.1]
    print(f"  bordillo corregido con las filas de coches en {len(movidos)} de {len(cambios)} lados de calle: "
          f"de {min(movidos, default=0):+.1f} a {max(movidos, default=0):+.1f} m")


def recoloca_coches(assets, variables):
    """Aparca en su sitio los coches que vio la ortofoto, siempre desde la posición de la foto («foto»:
    x, z, rumbo), así que repetirlo da lo mismo aunque cambien las aceras:
    1. Fuera las detecciones repetidas (dos cajas encima).
    2. En línea: paralelos a la calle y pegados al bordillo (HUECO_BORDILLO_M). La foto los da con 1–2
       palmos de error. Los que están lejos del bordillo (más de MAX_DESPLAZAMIENTO_M) no se mueven.
    3. Paso: si entre un coche y lo que tiene enfrente (otro coche o el bordillo) queda menos de PASO_MIN_M,
       se quita el que esté más lejos de su bordillo en la foto (circulaba) o, si ninguno, el peor visto."""
    ruta = assets / "coches_aparcados.json"
    if not variables or not ruta.is_file():
        return 0
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    lista = list(variables.values())
    todos = coches = coches_de_la_foto(datos)

    def caja(c, ancho=COCHE_ANCHO_M):
        largo = min(max(c["largo"], 4.1), 5.4)
        fx, fz = math.sin(c["rumbo"]), math.cos(c["rumbo"])
        return Polygon([(c["x"] + fx * largo / 2 * a - fz * ancho / 2 * b, c["z"] + fz * largo / 2 * a + fx * ancho / 2 * b)
                        for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))])

    def sin_montar(coches, parte):
        """Los coches, del mejor visto al peor, sin los que pisan a otro más de «parte» de su caja."""
        quedan, cajas = [], []
        for c in sorted(coches, key=lambda c: -c["confianza"]):
            p = caja(c)
            if all(p.intersection(q).area <= parte * p.area for q in cajas):
                quedan.append(c)
                cajas.append(p)
        return quedan

    total = len(coches)
    coches = sin_montar(coches, 0.25)
    repetidos = total - len(coches)
    movidos = 0
    en_linea = []             # (coche, calle, lado, metro de la calle, borde interior, separación en la foto)
    for c in coches:
        m = en_linea_con(c, lista)
        if not m:
            continue
        cv, lado, d, i, signo = m
        n, borde = cv.normal[i], cv.bordillo[0 if lado > 0 else 1][i]
        separacion = borde - (d + COCHE_ANCHO_M / 2)
        if abs(separacion) <= MAX_DESPLAZAMIENTO_M:
            corre = separacion - HUECO_BORDILLO_M
            c["x"] = round(c["x"] + n[0] * lado * corre, 2)
            c["z"] = round(c["z"] + n[1] * lado * corre, 2)
            c["rumbo"] = round(math.atan2(n[1] * signo, -n[0] * signo), 4)
            d += corre
            movidos += 1
        en_linea.append((c, cv, lado, cv.s[i], d - COCHE_ANCHO_M / 2, separacion))
    fuera = set()
    for k, (c, cv, lado, s, dentro, sep) in enumerate(en_linea):
        if id(c) in fuera:
            continue
        i = int(np.clip(round(s / (cv.s[1] - cv.s[0])), 0, len(cv.s) - 1))
        if dentro + cv.bordillo[1 if lado > 0 else 0][i] < PASO_MIN_M:
            fuera.add(id(c))                                           # él solo ya cierra la calle
            continue
        for c2, cv2, lado2, s2, dentro2, sep2 in en_linea[k + 1:]:
            if cv2 is not cv or lado2 == lado or id(c2) in fuera or abs(s - s2) > (c["largo"] + c2["largo"]) / 2 + 1.5:
                continue
            if dentro + dentro2 < PASO_MIN_M:
                # Enfrentados y sin paso: el que circulaba, o el peor visto
                if max(sep, sep2) > CIRCULA_M:
                    quita = c if sep > sep2 else c2
                else:
                    quita = c if c["confianza"] < c2["confianza"] else c2
                fuera.add(id(quita))
                if quita is c:
                    break
    coches = [c for c in coches if id(c) not in fuera]
    antes = len(coches)
    quedan = {id(c) for c in sin_montar(coches, 0.02)}
    coches = [c for c in coches if id(c) in quedan]
    puestos = {id(c) for c in coches}
    datos["coches"] = [c for c in todos if id(c) in puestos]
    datos["descartados"] = [c for c in todos if id(c) not in puestos]
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  coches aparcados: {len(coches)} de {total}; pegados al bordillo {movidos}; fuera {repetidos} repetidos, "
          f"{len(fuera)} que cerraban el paso y {antes - len(coches)} montados en otro")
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
        puestos = {tuple(p) for p in datos.get("puestos", [])}
        for a in datos["arboles"]:
            q = aparta(a[0], a[1], 0.6)
            if q:
                if (a[0], a[1]) in puestos:             # los de 19_arboles_calle.py siguen anotados
                    puestos.remove((a[0], a[1]))
                    puestos.add(tuple(q))
                a[0], a[1] = q
                n += 1
        if puestos:
            datos["puestos"] = sorted(list(p) for p in puestos)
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
