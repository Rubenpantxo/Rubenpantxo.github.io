# Kuadros

Galería 3D de fotografía. No necesita compilación ni claves: es HTML, CSS y JavaScript con el three.js de `js/vendor/three`.

## Añadir una foto

1. Copia la imagen en `images/` (WebP o JPG, unos 1440 px de lado). **Quítale antes los metadatos**: el repositorio es público y pueden incluir la ubicación.
2. Opcional: copia una versión de 512 px con el mismo nombre en `images/mini/`. Si falta, la galería usa la grande, pero carga más despacio.
3. Añade una línea en `fotos.json`:

   ```json
   {"archivo": "mi-foto.webp", "titulo": "Mi foto", "lugar": "Opcional", "fecha": "2026-01", "ancho": 1440, "alto": 1440, "etiquetas": ["cielo", "nubes"]}
   ```

El buscador mira el título, el lugar, el mes y las etiquetas. Que la foto esté en la carpeta no basta: si no figura en `fotos.json`, no aparece.
