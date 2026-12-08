// uniform sampler2D uTexture;
// uniform float uAspect;
// uniform float uRadius;
// uniform float uCorrect;   // 0 = tutorial (raw UV), 1 = aspect-corrected
// varying vec2 vUv;
// uniform vec2 uMouse;

// float circle(vec2 uv, vec2 center, float radius) {
//     vec2 d = uv - center;
//     d.x *= mix(1.0, uAspect, uCorrect);
//     return 1.0 - smoothstep(0.0, radius, length(d));
// }

// void main() {
//     vec4 tex = texture2D(uTexture, vUv);
//     vec3 bg = vec3(0.05);
//     gl_FragColor = vec4(mix(bg, tex.rgb, tex.a), 1.0);
// }

uniform sampler2D uTexture;
uniform vec3 uLightDir;      // unit vector pointing toward the light
varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vec4 tex = texture2D(uTexture, vUv);
  vec3 base = mix(vec3(0.35), tex.rgb, tex.a);   // lighter background so shading is visible
  float diffuse = max(dot(normalize(vNormal), uLightDir), 0.0);
  float light = 0.15 + 0.85 * diffuse;          // ambient + diffuse
  gl_FragColor = vec4(base * light, 1.0);
}