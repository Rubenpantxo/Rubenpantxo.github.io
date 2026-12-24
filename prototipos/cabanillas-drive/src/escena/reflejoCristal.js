// Para el sombreador: el cristal refleja más y deja ver menos de refilón, y sus brillos no se
// transparentan.
export const REFLEJO_CRISTAL = `
  float refilon = pow( 1.0 - abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3.0 );
  float brilloCristal = dot( reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3( 0.333 ) );
  diffuseColor.a = clamp( max( mix( diffuseColor.a, 0.92, refilon ), brilloCristal ), 0.0, 1.0 );`;
