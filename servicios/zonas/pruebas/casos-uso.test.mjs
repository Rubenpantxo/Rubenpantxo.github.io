import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const catalogo = JSON.parse(fs.readFileSync(new URL('../casos-uso.json', import.meta.url), 'utf8'));

test('el catálogo tiene identificadores únicos y vídeos reproducibles', () => {
    const ids = catalogo.casos.map(caso => caso.id);
    assert.equal(new Set(ids).size, ids.length, 'no debe haber casos duplicados');

    const casosConVideo = catalogo.casos.filter(caso => caso.video);
    assert.deepEqual(
        casosConVideo.map(caso => caso.id).sort(),
        ['ajedrez-3d', 'industria', 'logistica', 'supermercado', 'tienda-ropa']
    );

    const rutas = new Set();
    for (const caso of casosConVideo) {
        const archivo = path.resolve(raiz, caso.video);
        assert.ok(archivo.startsWith(raiz + path.sep), `${caso.id}: ruta fuera del repositorio`);
        assert.ok(!rutas.has(archivo), `${caso.id}: vídeo compartido con otro caso`);
        rutas.add(archivo);

        const datos = fs.readFileSync(archivo);
        assert.ok(datos.length > 10_000, `${caso.id}: archivo de vídeo vacío o incompleto`);
        assert.equal(datos.subarray(0, 4).toString('hex'), '1a45dfa3', `${caso.id}: no es un WebM válido`);
    }
});
