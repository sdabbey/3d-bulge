uniform vec2 uMouse;
uniform float uRadius;
uniform float uAspect;
uniform float uCorrect;
uniform float uIntensity;
varying vec2 vUv;
uniform float uHeight;      // viewport.height in world units
varying vec3 vNormal;


float circle(vec2 uv, vec2 center, float radius) {
  vec2 d = uv - center;
  d.x *= mix(1.0, uAspect, uCorrect);
  return 1.0 - smoothstep(0.0, radius, length(d));
}



vec3 bulgeNormal(vec2 uv, vec2 center, float radius, float intensity) {
  vec2 d = uv - center;
  d.x *= uAspect;                      // lighting assumes the aspect-corrected circle
  float dist = length(d);
  float t = clamp(dist / radius, 0.0, 1.0);
  float slope = intensity * 6.0 * t * (1.0 - t) / (radius * uHeight);
  vec2 dir = dist > 1e-5 ? d / dist : vec2(0.0);
  return normalize(vec3(slope * dir, 1.0));
}

void main() {
  vUv = uv;
  vec3 pos = position;
  vNormal = bulgeNormal(uv, uMouse, uRadius, uIntensity);
  pos.z += uIntensity * circle(uv, uMouse, uRadius);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}