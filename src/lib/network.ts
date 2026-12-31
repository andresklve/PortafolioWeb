/**
 * Escena 3D de Rikuy: un autoencoder de verdad, pequeño, revisa compras. La señal cruza las capas y,
 * si la red no logra reconstruir la compra, la neurona que más falla crece en rojo.
 * El brillo de cada neurona es su activación real. Todo depende solo del tiempo.
 */
import model from "./autoencoder.json";
import type { Lang } from "./content";
import { compile } from "./gl";
import { clamp, smooth, spring } from "./math";
import { encode, features, purchases } from "./purchases";

type Vec3 = [number, number, number];
const GAP = 1.95; // entre capas
const RINGS = [2.05, 1.5, 0.72, 1.5, 2.05];
const HOP = 0.42; // segundos por capa
const DONE = 0.45 + HOP * 4;
const NORMAL = DONE + 1.5, ODD = DONE + 3.6;
const SLOPE = Math.tan((13 * Math.PI) / 180); // la cámara abre 26 grados
const NEAR = 1, FAR = 80;

const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Los colores se mezclan en luz lineal, como en la realidad; el shader los devuelve a pantalla. */
const color = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as Vec3;

/** Pasa cada compra por la red una sola vez: activaciones, errores y veredicto. */
let clock = 0;
const runs = purchases.map((purchase) => {
  const x = encode(purchase.data).map((v, j) => (v - model.mean[j]) / model.std[j]);
  const layers = [x];
  model.layers.forEach(({ w, b }, l) => layers.push(w.map((row, i) => {
    const z = row.reduce((sum, v, j) => sum + v * layers[l][j], b[i]);
    return l === model.layers.length - 1 ? z : Math.tanh(z);
  })));
  const miss = x.map((v, j) => Math.abs(v - layers[4][j]));
  const odd = miss.reduce((sum, v) => sum + v * v, 0) / x.length > model.limit;
  const start = clock;
  clock += odd ? ODD : NORMAL;
  return { purchase, odd, start, length: clock - start, worst: miss.indexOf(Math.max(...miss)), glow: layers.map((l) => l.map((v) => clamp(Math.abs(v) / 1.2))) };
});

const PROJECT = `
uniform vec2 lens; // cuánto agranda la cámara a lo ancho y a lo alto
float depth(float z) { return (${((FAR + NEAR) / (FAR - NEAR)).toFixed(6)} * -z - ${((2 * FAR * NEAR) / (FAR - NEAR)).toFixed(6)}) / -z; }
vec4 project(vec3 p) { return vec4(p.xy * lens, depth(p.z) * -p.z, -p.z); }`;

/** Cada bola es un cuadrado que mira a la cámara; el shader le calcula la curva y la luz. */
const ballVertex = `#version 300 es
in vec2 corner; in vec4 ball; in vec4 paint;
out vec2 at; flat out vec4 b; flat out vec4 c;
${PROJECT}
void main() {
  at = corner * 1.04; b = ball; c = paint;
  gl_Position = project(ball.xyz + vec3(at * ball.w, 0.0));
}`;
const ballFragment = `#version 300 es
precision highp float;
in vec2 at; flat in vec4 b; flat in vec4 c;
uniform float dark;
${PROJECT}
out vec4 color;
void main() {
  float d = length(at), w = fwidth(d);
  float cover = 1.0 - smoothstep(1.0 - w, 1.0 + w * 0.5, d);
  if (cover < 0.01) discard;
  vec3 n = vec3(at, sqrt(max(0.0, 1.0 - d * d)));
  vec3 light = c.rgb;
  if (c.a > 0.5) {
    vec3 sun = normalize(vec3(-0.31, 0.62, 0.72)), r = reflect(vec3(0.0, 0.0, -1.0), n);
    float sky = 0.5 + 0.5 * n.y, rim = pow(1.0 - n.z, 3.0);
    light *= mix(0.5, 0.86, sky) + 0.42 * max(dot(n, sun), 0.0);
    light *= 1.0 - 0.3 * rim;
    light += rim * mix(0.05, 0.22, sky) * mix(1.0, 0.75, dark);                         // borde barnizado
    light += 0.10 * smoothstep(0.80, 0.97, dot(r, normalize(vec3(-0.2, 0.85, 0.5))));   // ventana del estudio
    light += 0.55 * pow(max(dot(n, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0), 130.0); // brillo del sol
  }
  gl_FragDepth = depth(b.z + b.w * n.z) * 0.5 + 0.5;
  color = vec4(pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0) * cover;
}`;
const wireVertex = `#version 300 es
in vec2 corner; in vec3 from; in vec3 to; in vec4 paint; // color y grosor
flat out vec3 c;
${PROJECT}
void main() {
  vec3 p = mix(from, to, corner.x * 0.5 + 0.5);
  vec2 way = to.xy / -to.z - from.xy / -from.z;
  p.xy += normalize(vec2(-way.y, way.x) + 1e-6) * corner.y * paint.w;
  c = paint.rgb;
  gl_Position = project(p);
}`;
const wireFragment = `#version 300 es
precision highp float;
flat in vec3 c; out vec4 color;
void main() { color = vec4(pow(c, vec3(1.0 / 2.2)), 1.0); }`;

export function createNetwork(canvas: HTMLCanvasElement, label: HTMLElement, lang: Lang, onChange: (text: string, odd: boolean | null) => void) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true })!;
  if (!gl) throw new Error("WebGL 2 no disponible");

  const nodes = RINGS.flatMap((radius, layer) => {
    const count = model.layers[layer]?.w[0].length ?? features.length;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (layer % 2 ? 0.26 : 0.4);
      return { layer, i, at: [(layer - 2) * GAP, Math.cos(angle) * radius, Math.sin(angle) * radius] as Vec3, size: layer === 2 ? 0.3 : layer % 4 ? 0.22 : 0.27 };
    });
  });
  const find = (layer: number, i: number) => nodes.findIndex((n) => n.layer === layer && n.i === i);
  const edges = model.layers.flatMap(({ w }, layer) => {
    const top = Math.max(...w.flat().map(Math.abs));
    return w.flatMap((row, to) => row.map((v, from) => ({ layer, from, a: find(layer, from), b: find(layer + 1, to), weight: Math.abs(v) / top })));
  });

  /** Un cuadrado repetido: `fields` dice cuántos números lleva cada dato de cada copia. */
  function batch(vertex: string, fragment: string, count: number, fields: Record<string, number>) {
    const { program, u } = compile(gl, vertex, fragment);
    const stride = Object.values(fields).reduce((a, b) => a + b);
    const data = new Float32Array(count * stride);
    const vao = gl.createVertexArray()!, buffer = gl.createBuffer()!;
    const field = (name: string, size: number, step: number, offset: number, each: number) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, step * 4, offset * 4);
      gl.vertexAttribDivisor(at, each);
    };
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    field("corner", 2, 2, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    let offset = 0;
    for (const [name, size] of Object.entries(fields)) { field(name, size, stride, offset, 1); offset += size; }
    const render = (used: number) => {
      gl.useProgram(program);
      gl.uniform2f(u("lens"), H / W / SLOPE, 1 / SLOPE);
      gl.uniform1f(u("dark"), dark ? 1 : 0);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, used);
    };
    return { data, stride, render };
  }
  let [W, H, far] = [1, 1, 1];
  let dark = false;
  let rest: Vec3, wire: Vec3;
  const balls = batch(ballVertex, ballFragment, nodes.length + edges.length, { ball: 4, paint: 4 });
  const wires = batch(wireVertex, wireFragment, edges.length, { from: 3, to: 3, paint: 4 });
  const hot = ["#2f6bff", "#4a4cf8", "#6a2cf5", "#4a4cf8", "#2f6bff"].map(color);
  const bad = color("#ea1530");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function theme() {
    dark = document.documentElement.dataset.theme === "dark";
    rest = color(dark ? "#2e2f3d" : "#d3d5e0");
    wire = color(dark ? "#2d2d3e" : "#dcdde6");
  }
  function resize() {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    far = Math.max((4.7 * H) / (SLOPE * W), 3.1 / SLOPE) + 1;
  }

  let said = "";
  function draw(time: number, yaw: number, pitch: number) {
    const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    // La cámara mira apenas desde arriba
    const eye = [far * 0.1961, far * 0.9806], tilt = Math.atan2(eye[0] - 0.1, eye[1]), ct = Math.cos(tilt), st = Math.sin(tilt);
    const view = ([x, y, z]: Vec3): Vec3 => {
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      const y2 = y * cx - z1 * sx - eye[0], z2 = y * sx + z1 * cx - eye[1];
      return [x1, y2 * ct - z2 * st, y2 * st + z2 * ct];
    };
    const now = time % clock;
    const run = runs.findLast((r) => r.start <= now)!;
    const t = now - run.start;
    const fade = 1 - smooth((t - run.length + 0.4) / 0.4);
    const reach = (t - 0.45) / HOP; // capa a la que ya llegó la señal
    const verdict = smooth((t - DONE) / 0.35) * fade;
    const alarm = run.odd ? verdict : 0;

    const state = `${run.start}${t > DONE}`;
    if (state !== said) {
      said = state;
      onChange(run.purchase[lang], t > DONE ? run.odd : null);
      if (run.odd) label.textContent = features[run.worst][lang];
    }

    let spot: Vec3 | null = null;
    const spots = nodes.map((n) => view(n.at));
    const round: { at: Vec3; size: number; paint: Vec3; shiny: number }[] = nodes.map((n, i) => {
      const lit = smooth((reach - n.layer + 0.35) / 0.35) * fade;
      const glow = run.glow[n.layer][n.i];
      let paint = mix(rest, hot[n.layer], lit * (0.25 + 0.75 * glow));
      let size = n.size * (1 + 0.3 * lit * glow);
      if (run.odd && n.layer === 4 && n.i === run.worst) {
        paint = mix(paint, bad, alarm);
        size *= 1 + 0.75 * spring((t - DONE) / 0.9) * fade;
        spot = spots[i];
      } else if (alarm) paint = mix(paint, rest, alarm * 0.6); // el resto se apaga para que destaque
      return { at: spots[i], size, paint, shiny: 1 };
    });
    edges.forEach((e, i) => {
      const strength = e.weight * run.glow[e.layer][e.from];
      const k = clamp(reach - e.layer);
      const lit = smooth(k) * fade * (1 - alarm * 0.7) * clamp(strength * 1.6);
      wires.data.set([...spots[e.a], ...spots[e.b], ...mix(wire, hot[e.layer], lit), 0.009 + 0.026 * lit], i * wires.stride);
      const pulse = k > 0 && k < 1 ? 0.1 * Math.sin(k * Math.PI) * clamp(0.25 + strength) : 0;
      if (pulse > 0.002) round.push({ at: mix(spots[e.a], spots[e.b], smooth(k)), size: pulse, paint: hot[e.layer], shiny: 0 });
    });
    round.sort((a, b) => a.at[2] - b.at[2]); // de atrás hacia adelante, para que los bordes queden suaves
    round.forEach((b, i) => balls.data.set([...b.at, b.size, ...b.paint, b.shiny], i * balls.stride));

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    wires.render(edges.length);
    balls.render(round.length);

    // El motivo va encima de la neurona que falló, sin salirse del dibujo
    label.style.opacity = alarm.toFixed(2);
    if (alarm && spot) {
      const [x, y, z] = spot as Vec3;
      const unit = H / 2 / (SLOPE * -z); // píxeles por unidad a esa distancia
      const half = label.offsetWidth / 2;
      const left = Math.min(W - half, Math.max(half, W / 2 + x * unit));
      const top = Math.max(label.offsetHeight, H / 2 - y * unit - 0.5 * unit - 6);
      label.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }
  theme();
  resize();
  const first = runs.find((r) => r.odd)!;
  return { draw, resize, theme, alertAt: first.start + DONE + 1.5 };
}
