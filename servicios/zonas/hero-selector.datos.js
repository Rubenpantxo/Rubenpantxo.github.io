// ============================================================
// Perfiles, etiquetas, alias de URL y acentos de los filtros de proyecto.
// ============================================================

/** Perfil activo si no llega otro por la URL (?perfil=) ni por la sesión. */
export const DEFECTO = 'web';

/** Alias admitidos en ?perfil= para enlaces de campaña cortos. */
export const ALIAS = {
    app: 'web', webapp: 'web',
    webgl: '3d', visualizacion: '3d',
    auto: 'automatizacion', ia: 'automatizacion', edge: 'automatizacion'
};

export const PERFILES = {
    web: { etiqueta: 'Web y apps', acento: '#7c6cff' },
    '3d': { etiqueta: 'Producto 3D', acento: '#4ce0b3' },
    automatizacion: { etiqueta: 'Herramientas', acento: '#ffb648' }
};
