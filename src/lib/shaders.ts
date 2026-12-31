/** Mueve cada punto entre dos escenas 3D. Todo el trabajo por punto ocurre en la tarjeta gráfica. */
export const pointsVertex = `#version 300 es
precision highp float;
in vec3 pA, nA, pB, nB;
in float sA, sB;
in vec4 cA, cB;   // color; con w > 0 es un número de la paleta del tema
in vec4 rnd;
uniform mat3 rA, rB;
uniform vec2 oA, oB, screen;
uniform int idA, idB;
uniform float mixing, time, dpr, dark, unit;
uniform vec3 mouse;  // x, y, fuerza
uniform vec4 shock;  // x, y, radio, fuerza
uniform vec3 palette[8];
uniform vec3 waves[2];
uniform vec2 waveRadius;
uniform float loose;   // 1 cuando el retrato está hecho de puntos
out vec3 color;

mat2 spin(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

vec3 place(int id, vec3 p, mat3 r, vec2 o) {
  if (id == 0) return p + vec3(o, -2.0);  // el retrato nunca gira ni se deforma
  if (id == 1) p += 20.0 * sin(time * vec3(0.7, 0.6, 0.5) + rnd.xyz * 19.0);
  else if (id == 2) p += 5.0 * sin(time * 1.3 + rnd.xyz * 19.0);
  else if (id == 3) p.y += 9.0 * sin(time * 1.5 + p.x * 0.014 + p.z * 0.011);
  return r * p + vec3(o, 0.0);
}

vec3 paint(int id, vec3 p, vec3 n, vec4 c, mat3 r, inout float size) {
  vec3 base = c.w > 0.5 ? palette[int(c.w + 0.5)] : c.rgb;
  vec3 m = r * n;
  if (id == 0) size *= loose;
  if (id == 4) {
    if (m.z < 0.02) size = 0.0;
    base *= 0.62 + 0.5 * max(dot(m, normalize(vec3(-0.4, 0.6, 0.8))), 0.0);
    for (int i = 0; i < 2; i++) {
      float hit = exp(-pow((distance(p, waves[i]) - waveRadius[i]) / (unit * 0.05), 2.0));
      base = mix(base, dark > 0.5 ? vec3(1.0) : palette[1], hit * 0.85);
      size *= 1.0 + hit * 0.7;
    }
  }
  return base;
}

void main() {
  float t = clamp(mixing * 1.5 - rnd.w * 0.5, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  float a = sA, b = sB;
  vec3 from = paint(idA, pA, nA, cA, rA, a);
  vec3 to = paint(idB, pB, nB, cB, rB, b);
  color = mix(from, to, e);
  float size = mix(a, b, e);

  vec3 p = mix(place(idA, pA, rA, oA), place(idB, pB, rB, oB), e);
  vec3 away = rnd.xyz - 0.5;
  p += sin(e * 3.14159) * away * vec3(240.0, 240.0, 700.0);

  vec2 d = p.xy - shock.xy;
  float wave = shock.w * exp(-pow((length(d) - shock.z) / 48.0, 2.0));
  p += vec3(normalize(d + 0.001) * 26.0, 150.0) * wave;
  d = p.xy - mouse.xy;
  p.z += mouse.z * 60.0 * exp(-dot(d, d) / 6400.0);

  vec2 focus = mix(oA, oB, e);
  float f = 1200.0 / max(1200.0 - p.z, 260.0);
  vec2 xy = focus + (p.xy - focus) * f;
  gl_Position = vec4(xy / screen * 2.0, clamp(-p.z / 1600.0, -0.99, 0.99), 1.0);
  gl_PointSize = size * f * dpr;
  if (size < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const pointsFragment = `#version 300 es
precision mediump float;
in vec3 color;
out vec4 pixel;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  pixel = vec4(color, 1.0);
}`;

/** El afiche: la foto real, nítida, saliendo de un cuadro con profundidad. */
export const photoVertex = `#version 300 es
in vec2 corner;
uniform vec2 center, half_, screen;
out vec2 uv;
void main() {
  uv = vec2(corner.x, -corner.y) * 0.5 + 0.5;
  gl_Position = vec4((center + corner * half_) / screen * 2.0, 0.0, 1.0);
}`;

export const photoFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D image, digits;
uniform float solid;  // 1 = afiche entero; al bajar se deshace por celdas
uniform float time, top;
uniform vec2 look;    // hacia dónde mira el cursor, de -1 a 1
uniform vec4 lens;    // x, y, radio, y radio de la onda del clic
uniform vec3 wave;    // x, y, fuerza
uniform vec3 near, far;
out vec4 pixel;

const vec2 SIZE = vec2(558.0, 826.0);

/** La foto no se mueve nunca: solo el fondo. Se evita el borde del archivo, que es medio transparente. */
vec2 onPhoto(vec2 p) {
  return clamp(p / SIZE, vec2(0.004, 0.0), vec2(0.996, 0.995));
}
/** Foto (premultiplicada) sobre el cuadro. */
vec4 poster(vec2 p, float blur) {
  vec4 base = vec4(0.0);
  if (p.y > top) {
    // Marcos que se alejan hacia un punto de fuga que sigue al cursor
    vec2 v = vec2(279.0, (top + SIZE.y) * 0.46) + look * vec2(95.0, 70.0);
    vec2 a = (p - v) / (vec2(SIZE.x, SIZE.y) - v), b = (v - p) / (v - vec2(0.0, top));
    float s = clamp(max(max(a.x, a.y), max(b.x, b.y)), 0.02, 1.0);
    float deep = -log2(s) * 3.2 - time * 0.35;
    float fold = fract(deep);
    vec3 c = mix(near, far, smoothstep(1.0, 0.12, s));
    c *= 1.0 - 0.2 * smoothstep(0.55, 1.0, fold) * smoothstep(0.02, 0.3, s);
    c += 0.07 * smoothstep(0.12, 0.0, fold);
    float shadow = textureLod(image, onPhoto(p - vec2(20.0, 10.0)), 4.6).a;
    base = vec4(clamp(c * (1.0 - 0.3 * shadow), 0.0, 1.0), 1.0);
  }
  vec2 q = onPhoto(p);
  vec4 photo = blur > 0.0 ? textureLod(image, q, blur) : texture(image, q);
  return photo + base * (1.0 - photo.a);
}
void main() {
  vec2 p = uv * SIZE;
  float grain = fract(sin(dot(floor(p / 5.0), vec2(12.99, 78.23))) * 43758.55);
  if (grain > solid * 1.001) discard;
  pixel = poster(p, 0.0);

  // Lo que ve una IA: cada celda es el número de su brillo
  float d = distance(p, lens.xy);
  float ripple = abs(distance(p, wave.xy) - lens.w);
  float seen = max(1.0 - smoothstep(lens.z - 1.5, lens.z, d), wave.z * (1.0 - smoothstep(34.0, 36.0, ripple)));
  if (seen > 0.0) {
    vec2 cell = vec2(12.0, 16.0);
    vec4 c = poster((floor(p / cell) + 0.5) * cell, 3.4);
    float light = dot(c.rgb, vec3(0.3, 0.59, 0.11));
    vec2 at = fract(p / cell);
    float ink = textureLod(digits, vec2((floor(clamp(light, 0.0, 0.999) * 10.0) + at.x) / 10.0, at.y), 1.0).a;
    vec3 data = mix(vec3(0.03, 0.03, 0.05), c.rgb * 0.85 + 0.22, ink);
    pixel = mix(pixel, vec4(data, 1.0) * step(0.4, c.a), seen);
    float rim = 1.0 - smoothstep(1.2, 2.6, abs(d - lens.z + 2.0));
    if (lens.z > 8.0) pixel = mix(pixel, vec4(1.0), rim * step(0.4, c.a));
  }
  if (pixel.a < 0.01) discard;
}`;

/** Conexiones entre neuronas y los impulsos que las recorren. */
export const linksVertex = `#version 300 es
precision highp float;
in vec3 a, b;
in float q;  // 0 y 1: extremos de la línea; negativo: impulso con esa fase
uniform mat3 r;
uniform vec2 o, screen;
uniform float time, dpr;
out float facing;
void main() {
  float k = q < 0.0 ? fract(time * 0.45 - q) : q;
  vec3 m = mix(a, b, k);
  vec3 p = r * (m * 1.03);
  facing = p.z;
  float f = 1200.0 / (1200.0 - p.z);
  gl_Position = vec4((o + p.xy * f) / screen * 2.0, clamp(-(p.z + 14.0) / 1600.0, -0.99, 0.99), 1.0);
  gl_PointSize = 7.0 * dpr * f;
}`;

export const linksFragment = `#version 300 es
precision mediump float;
in float facing;
uniform vec4 tint;
uniform bool round;
out vec4 pixel;
void main() {
  if (facing < 0.0) discard;
  if (round && length(gl_PointCoord - 0.5) > 0.5) discard;
  pixel = vec4(tint.rgb * tint.a, tint.a);
}`;
