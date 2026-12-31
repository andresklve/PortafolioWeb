import { at as offset, createBrain, type Brain } from "./brain";
import type { Edge } from "./digits";
import { compile } from "./gl";
import { clamp } from "./math";
import { linksFragment, linksVertex, photoFragment, photoVertex, pointsFragment, pointsVertex, wiresFragment, wiresVertex } from "./shaders";

/**
 * Los mismos puntos forman cada escena 3D de la portada: retrato, ruido, grupos, modelo, cerebro y la red que lee números.
 * El avance depende solo del scroll, así que se puede ir y volver sin saltos.
 */
const STRIDE = 11; // posición 3, normal 3, tamaño 1, color 3, número de paleta 1
type Vec3 = [number, number, number];
type Point = { p: Vec3; n?: Vec3; size: number; rgb?: Vec3; ink?: number };
type Center = { x: number; y: number };

const INK = 1, RED = 2, BLUE = 3, GREEN = 4, AMBER = 5, VIOLET = 6, FRAME = 7;
const PALETTES = {
  light: ["#0b0b0d", "#0b0b0d", "#e0162b", "#1668e6", "#12a05c", "#f59b0b", "#7c4dff", "#e0162b"],
  dark: ["#f4f4f5", "#f4f4f5", "#ff4d5a", "#4da3ff", "#3ddc97", "#ffc24b", "#a98bff", "#6a22e8"],
};
// Capas del relieve, de abajo hacia arriba: rojo de día, morado azul de noche
const POSTER = { light: ["#8a0719", "#e0162b", "#ffb3a3"], dark: ["#240a78", "#6a22e8", "#6cc0ff"] };
/** Neuronas de la red que lee números, capa por capa: columnas, filas, separación, posición y color. */
const LAYERS = [
  { cols: 20, rows: 20, gap: 0.027, x: -0.68, ink: BLUE, share: 0.4, ease: 0.35 },
  { cols: 8, rows: 12, gap: 0.052, x: -0.08, ink: BLUE, share: 0.2, ease: 0.16 },
  { cols: 6, rows: 8, gap: 0.07, x: 0.42, ink: VIOLET, share: 0.15, ease: 0.11 },
  { cols: 1, rows: 10, gap: 0.112, x: 1.02, ink: RED, share: 0.25, ease: 0.08 },
];
const NEURONS = LAYERS.flatMap((l, layer) => Array.from({ length: l.cols * l.rows }, (_, i) => ({ layer, i })));
const FACING = 0.9; // giro con el que la red mira al visitante
const POSTER_TOP = 205; // altura de la foto donde empieza el cuadro; la cabeza sobresale
const rgb = (hex: string): Vec3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Vec3;
const bell = (x: number, y: number, rx: number, ry = rx) => Math.exp(-((x / rx) ** 2) - (y / ry) ** 2);

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un punto por celda de la foto, plano y con su color real: solo se ve cuando la foto se deshace. */
function samplePortrait(photo: HTMLImageElement, width: number, columns: number): Point[] {
  const rows = Math.round((columns * 826) / 558);
  const c = document.createElement("canvas");
  c.width = columns;
  c.height = rows;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(photo, 0, 0, columns, rows);
  const px = g.getImageData(0, 0, columns, rows).data;
  const k = width / 558;
  const step = 558 / columns;
  const out: Point[] = [];
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < columns; q++) {
      const i = (r * columns + q) * 4;
      const x = (q + 0.5) * step;
      const y = (r + 0.5) * step;
      const person = px[i + 3] >= 150;
      if (!person && y < POSTER_TOP) continue;
      const point: Point = { p: [(x - 279) * k, (413 - y) * k, 0], size: step * k * 1.3 };
      if (person) point.rgb = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255];
      else point.ink = FRAME;
      out.push(point);
    }
  return out;
}

export function createPoints(canvas: HTMLCanvasElement, story: HTMLElement, photo: HTMLImageElement, frame: HTMLElement) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true })!;
  if (!gl) throw new Error("WebGL 2 no disponible");
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const steps = story.querySelectorAll<HTMLElement>("[data-step]");
  const born = performance.now();

  const dots = compile(gl, pointsVertex, pointsFragment);
  const links = compile(gl, linksVertex, linksFragment);
  const picture = compile(gl, photoVertex, photoFragment);
  const wires = compile(gl, wiresVertex, wiresFragment);
  const goal = new Float32Array(NEURONS.length);
  const glow = new Float32Array(NEURONS.length);
  const bytes = new Uint8Array(NEURONS.length);
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, NEURONS.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  // Tira con los diez dígitos para la lupa
  const strip = document.createElement("canvas");
  strip.width = 480;
  strip.height = 64;
  const pen = strip.getContext("2d")!;
  pen.font = "600 58px ui-monospace, Menlo, Consolas, monospace";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  for (let i = 0; i < 10; i++) pen.fillText(String(i), i * 48 + 24, 35);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const card = gl.createVertexArray()!;
  gl.bindVertexArray(card);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(picture.program, "corner"));
  gl.vertexAttribPointer(gl.getAttribLocation(picture.program, "corner"), 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  let W = 0, H = 0, N = 0, dpr = 1, unit = 280, brainScale = 280;
  let centers: Center[] = [];
  let pairs: WebGLVertexArrayObject[] = []; // 0-4: escena k → k+1; 5: ruido → retrato (entrada)
  let buffers: WebGLBuffer[] = [];
  let brain: Brain;
  let net: { vao: WebGLVertexArrayObject; lines: number; pulses: number };
  let places: Vec3[] = [];
  let edges: Edge[] = [];
  let web: { vao: WebGLVertexArrayObject; lines: number; pulses: number } | null = null;
  let visible = true;
  let raf = 0;
  const shock = { x: 0, y: 0, at: -1e9 };
  const lens = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0, yaw: 0, pitch: 0, force: 0, on: false };

  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.push(buffer);
    return buffer;
  };
  const attribute = (program: WebGLProgram, name: string, size: number, stride: number, start: number) => {
    const location = gl.getAttribLocation(program, name);
    if (location < 0) return;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, start * 4);
  };

  function build() {
    buffers.forEach((b) => gl.deleteBuffer(b));
    [...pairs, net?.vao, web?.vao].forEach((v) => v && gl.deleteVertexArray(v));
    buffers = [];
    const wide = innerWidth >= 768;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const f = frame.getBoundingClientRect();
    const c = canvas.getBoundingClientRect();
    const beside = wide && innerWidth > innerHeight; // el texto va al lado; si no, debajo
    const box = beside ? { x: W * 0.46, y: H * 0.15, w: W * 0.48, h: H * 0.7 } : { x: W * 0.07, y: H * 0.12, w: W * 0.86, h: H * 0.44 };
    // Centros en píxeles desde el medio del lienzo, con y hacia arriba
    const middle: Center = { x: box.x + box.w / 2 - W / 2, y: H / 2 - (box.y + box.h / 2) };
    centers = [{ x: f.left - c.left + f.width / 2 - W / 2, y: H / 2 - (f.top - c.top + f.height / 2) }, middle, middle, middle, middle, middle];
    unit = f.width / 2;

    const rnd = random(7);
    const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    const portrait = samplePortrait(photo, f.width, wide ? 170 : 120);
    // Orden barajado para que ninguna zona de la cara viaje junta
    N = portrait.length;
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [portrait[i], portrait[j]] = [portrait[j], portrait[i]];
    }

    const dot = wide ? 2.5 : 1.8;
    const any = [RED, BLUE, GREEN, AMBER, VIOLET];
    const noise = (): Point => ({
      p: [(rnd() - 0.5) * box.w * 1.05, (rnd() - 0.5) * box.h * 1.1, (rnd() - 0.5) * box.w * 0.9],
      size: dot * (0.45 + rnd() * 0.8),
      ink: rnd() < 0.45 ? INK : any[Math.floor(rnd() * 5)],
    });

    const reach = Math.min(box.w, box.h) * (beside ? 1 : 0.86); // en el celular, sin tocar los bordes
    const groups: [Vec3, number, number][] = [
      [[-0.4, 0.1, 0.1], 0.095, RED], [[0.34, 0.26, -0.16], 0.09, BLUE], [[0.12, -0.28, 0.26], 0.115, GREEN],
      [[-0.2, -0.22, -0.34], 0.08, AMBER], [[-0.02, 0.4, 0.04], 0.065, VIOLET],
    ];
    const cluster = (i: number): Point => {
      const [m, spread, ink] = groups[i % 5];
      return { p: m.map((v) => (v + normal() * spread) * reach) as Vec3, size: dot * 0.95, ink };
    };

    // Superficie de un modelo, pintada por altura, con el camino que baja hasta el mínimo
    const height = (u: number, v: number) =>
      0.3 * Math.sin(2.3 * u + 0.6) * Math.cos(2.5 * v) + 0.72 * bell(u - 0.45, v + 0.3, 0.34) - 0.8 * bell(u + 0.35, v - 0.25, 0.42);
    const ramp = [[0, "#3a2bd9"], [0.3, "#1496e6"], [0.52, "#17c08a"], [0.74, "#ffc02e"], [1, "#f0283c"]] as const;
    const heat = (h: number): Vec3 => {
      const t = clamp((h + 0.85) / 1.75);
      const i = Math.max(1, ramp.findIndex(([s]) => s >= t));
      const [a, b] = [ramp[i - 1], ramp[i]];
      const m = (t - a[0]) / (b[0] - a[0]);
      const [x, y] = [rgb(a[1]), rgb(b[1])];
      return [0, 1, 2].map((q) => x[q] + (y[q] - x[q]) * m) as Vec3;
    };
    const spot = (u: number, v: number, lift = 0): Vec3 => [u * reach * 0.45, (height(u, v) * 0.32 + lift) * reach, v * reach * 0.45];
    const path: Vec3[] = [];
    for (let i = 0, u = 0.36, v = -0.14; i < 260; i++) {
      path.push(spot(u, v, 0.018));
      u -= ((height(u + 0.01, v) - height(u - 0.01, v)) / 0.02) * 0.012;
      v -= ((height(u, v + 0.01) - height(u, v - 0.01)) / 0.02) * 0.012;
    }
    const side = Math.floor(Math.sqrt(N * 0.9));
    const surface = (i: number): Point => {
      if (i < side * side) {
        const u = ((i % side) / (side - 1)) * 2 - 1;
        const v = (Math.floor(i / side) / (side - 1)) * 2 - 1;
        return { p: spot(u, v), size: dot * 0.86, rgb: heat(height(u, v)) };
      }
      if (i % 3 === 0) {
        const p = path[Math.floor(rnd() * path.length)];
        return { p: p.map((q) => q + normal() * 1.4) as Vec3, size: dot * 1.5, ink: INK };
      }
      const [u, v] = [rnd() * 2 - 1, rnd() * 2 - 1];
      return { p: spot(u, v, Math.abs(normal()) * 0.07), size: dot * 0.8, ink: INK };
    };

    brain = createBrain(N, rnd);
    brainScale = Math.min(box.w / 2.1, box.h / 1.72);
    const lift = 0.1 * brainScale;
    const lobes = [RED, BLUE, GREEN, AMBER, VIOLET, INK];
    const mind = (i: number): Point => {
      const o = offset(i);
      const d = brain.data;
      return {
        p: [d[o] * brainScale, d[o + 1] * brainScale + lift, d[o + 2] * brainScale],
        n: [d[o + 3], d[o + 4], d[o + 5]],
        size: dot * 1.25,
        ink: lobes[brain.region[i]],
      };
    };

    // La red que lee números: cada neurona es un grupito de puntos, y las diez respuestas son los propios dígitos
    const span = Math.min(reach, box.w / 1.4); // la red es más ancha que las demás escenas
    const across = ([x, y]: [number, number]): Vec3 => [x * Math.cos(FACING), y, x * Math.sin(FACING)]; // de frente a la pantalla
    places = NEURONS.map(({ layer, i }) => {
      const { cols, rows, gap, x } = LAYERS[layer];
      return [x * span, ((rows - 1) / 2 - Math.floor(i / cols)) * gap * span, ((i % cols) - (cols - 1) / 2) * gap * span];
    });
    const glyphs = Array.from({ length: 10 }, (_, d) => {
      const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      g.canvas.width = g.canvas.height = 64;
      g.font = `700 76px ${getComputedStyle(document.body).fontFamily}`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.fillText(String(d), 32, 59);
      const px = g.getImageData(0, 0, 64, 64).data;
      return Array.from({ length: 4096 }, (_, q) => q).filter((q) => px[q * 4 + 3] > 128).map((q): [number, number] => [(q % 64) / 64 - 0.5, 0.5 - Math.floor(q / 64) / 64]);
    });
    const starts = [0, 400, 496, 544];
    const reader = (i: number): Point => {
      let part = (i + 0.5) / N, layer = 0;
      while (layer < 3 && part >= LAYERS[layer].share) part -= LAYERS[layer++].share;
      const { cols, rows, gap, ink } = LAYERS[layer];
      const id = starts[layer] + (i % (cols * rows));
      const c = places[id];
      let d: Vec3;
      if (layer === 3) d = across(glyphs[id - 544][Math.floor(rnd() * glyphs[id - 544].length)].map((v) => (v + (rnd() - 0.5) / 64) * gap * 0.9 * span) as [number, number]);
      else {
        // Los píxeles son discos planos; las neuronas, esferas
        const a = rnd() * Math.PI * 2, w = rnd() * 2 - 1, s = Math.sqrt(1 - w * w), h = Math.sqrt(rnd());
        const radius = gap * span * (layer ? 0.3 : 0.36);
        d = layer ? [w * radius, Math.sin(a) * s * radius, Math.cos(a) * s * radius] : [0, Math.sin(a) * h * radius, Math.cos(a) * h * radius];
      }
      return { p: c.map((v, q) => v + d[q]) as Vec3, n: c, size: dot * (layer === 3 ? 1.05 : 0.95), rgb: [id, 0, 0], ink };
    };

    const scenes = [(i: number) => portrait[i], noise, cluster, surface, mind, reader].map((make) => {
      const data = new Float32Array(N * STRIDE);
      for (let i = 0; i < N; i++) {
        const { p, n = [0, 0, 1], size, rgb: color = [0, 0, 0], ink = 0 } = make(i);
        data.set([...p, ...n, size, ...color, ink], i * STRIDE);
      }
      return upload(data);
    });
    const extra = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) extra.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    const extras = upload(extra);

    pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 0]].map(([a, b]) => {
      const vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      for (const [scene, x] of [[a, "A"], [b, "B"]] as const) {
        gl.bindBuffer(gl.ARRAY_BUFFER, scenes[scene]);
        attribute(dots.program, `p${x}`, 3, STRIDE, 0);
        attribute(dots.program, `n${x}`, 3, STRIDE, 3);
        attribute(dots.program, `s${x}`, 1, STRIDE, 6);
        attribute(dots.program, `c${x}`, 4, STRIDE, 7);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, extras);
      attribute(dots.program, "rnd", 4, 4, 0);
      return vao;
    });

    const spotOf = (i: number) => mind(i).p;
    const wires: number[] = [];
    for (const [a, b] of brain.links) for (const q of [0, 1]) wires.push(...spotOf(a), ...spotOf(b), q);
    const lines = wires.length / 7;
    brain.links.forEach(([a, b]) => wires.push(...spotOf(a), ...spotOf(b), -0.001 - rnd()));
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    upload(new Float32Array(wires));
    attribute(links.program, "a", 3, 7, 0);
    attribute(links.program, "b", 3, 7, 3);
    attribute(links.program, "q", 1, 7, 6);
    net = { vao, lines, pulses: brain.links.length };
    gl.bindVertexArray(null);
    web = null;
    weave();
    draw();
  }

  /** Tiende las conexiones de la red. Los pesos llegan después de la página, así que puede tocar esperar. */
  function weave() {
    if (!edges.length || !places.length) return;
    if (web) gl.deleteVertexArray(web.vao);
    const rows: number[] = [];
    const add = (e: Edge, k: number) => rows.push(...places[e.from], ...places[e.to], k, e.from, e.weight, e.to);
    for (const e of edges) { add(e, 0); add(e, 1); }
    edges.forEach((e, i) => add(e, -0.001 - ((i * 0.618) % 1)));
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    upload(new Float32Array(rows));
    attribute(wires.program, "a", 3, 10, 0);
    attribute(wires.program, "b", 3, 10, 3);
    attribute(wires.program, "k", 4, 10, 6);
    gl.bindVertexArray(null);
    web = { vao, lines: edges.length * 2, pulses: edges.length };
  }

  /** El brillo avanza capa por capa: las del fondo reaccionan más tarde. */
  function light(now = false) {
    NEURONS.forEach(({ layer }, i) => {
      glow[i] += (goal[i] - glow[i]) * (now ? 1 : LAYERS[layer].ease);
      bytes[i] = glow[i] * 255;
    });
    gl.activeTexture(gl.TEXTURE2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NEURONS.length, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
  }

  /** 0 = retrato, 1 = ruido... Cada escena se queda quieta un rato antes de cambiar. */
  function progress() {
    const p = clamp(-story.getBoundingClientRect().top / innerHeight, 0, 5);
    const k = Math.min(Math.floor(p), 4);
    const t = clamp((p - k - 0.12) / 0.7);
    return { k, t: still ? Math.round(t) : t };
  }

  /** Giro de cada escena: se mueve sola y además sigue al cursor. */
  function rotation(id: number, time: number) {
    const [yaw, pitch] = [
      [0, 0],
      [time * 0.12 + mouse.yaw * 0.4, 0.2 + mouse.pitch * 0.2],
      [time * 0.28 + mouse.yaw * 0.6, 0.25 + mouse.pitch * 0.3],
      [0.55 + 0.4 * Math.sin(time * 0.25) + mouse.yaw * 0.5, 0.55 + mouse.pitch * 0.2],
      [0.85 * Math.sin(time * 0.38) + mouse.yaw * 0.6, 0.16 + mouse.pitch * 0.3],
      [FACING + 0.1 * Math.sin(time * 0.4) + mouse.yaw * 0.22, 0.1 + mouse.pitch * 0.12],
    ][id];
    const [c, s, d, z] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    // Rx(pitch) · Ry(yaw), por columnas
    return new Float32Array([c, z * s, -d * s, 0, d, z, s, -z * c, d * c]);
  }

  function draw() {
    if (!pairs.length) return;
    const now = performance.now();
    const time = still ? 1 : (now - born) / 1000;
    let { k, t } = progress();
    let [a, b, pair] = [k, k + 1, k];
    // Al entrar, el retrato nace del ruido
    const intro = still ? 1 : clamp((now - born - 100) / 2300);
    if (k === 0 && t === 0 && intro < 1) [a, b, pair, t] = [1, 0, 5, intro];
    const dark = root.dataset.theme === "dark";
    const palette = PALETTES[dark ? "dark" : "light"].map(rgb);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);

    const { u } = dots;
    gl.useProgram(dots.program);
    gl.uniformMatrix3fv(u("rA"), false, rotation(a, time));
    gl.uniformMatrix3fv(u("rB"), false, rotation(b, time));
    gl.uniform2f(u("oA"), centers[a].x, centers[a].y);
    gl.uniform2f(u("oB"), centers[b].x, centers[b].y);
    gl.uniform2f(u("screen"), W, H);
    gl.uniform1i(u("acts"), 2);
    gl.uniform3f(u("idle"), ...rgb(dark ? "#3a3a48" : "#cfd1de"));
    gl.uniform1i(u("idA"), a);
    gl.uniform1i(u("idB"), b);
    gl.uniform1f(u("mixing"), t);
    gl.uniform1f(u("time"), time);
    gl.uniform1f(u("dpr"), dpr);
    gl.uniform1f(u("dark"), dark ? 1 : 0);
    gl.uniform1f(u("unit"), a === 4 || b === 4 ? brainScale : unit);
    // La foto es sólida en reposo y se deshace en puntos al bajar o al entrar
    const solid = a === 0 ? 1 - clamp(t / 0.09) : b === 0 ? clamp((t - 0.9) / 0.1) : 0;
    gl.uniform1f(u("loose"), solid > 0.999 ? 0 : 1);
    const age = (now - shock.at) / 1000;
    gl.uniform4f(u("shock"), shock.x, shock.y, age * 620, Math.exp(-age * 1.7));
    gl.uniform3f(u("mouse"), mouse.x, mouse.y, mouse.force);
    gl.uniform3fv(u("palette"), palette.flat());
    const waves = [0, 1].map((w) => {
      const phase = time / 3 + w * 0.5;
      const o = offset(brain.nodes[(Math.floor(phase) * 17 + w * 29) % brain.nodes.length]);
      return { p: [brain.data[o], brain.data[o + 1] + 0.1, brain.data[o + 2]].map((v) => v * brainScale), r: (phase % 1) * 1.7 * brainScale };
    });
    gl.uniform3fv(u("waves"), waves.flatMap((w) => w.p));
    gl.uniform2f(u("waveRadius"), waves[0].r, waves[1].r);
    gl.bindVertexArray(pairs[pair]);
    gl.drawArrays(gl.POINTS, 0, N);

    if (solid > 0) {
      gl.useProgram(picture.program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(picture.u("center"), centers[0].x, centers[0].y);
      gl.uniform2f(picture.u("half_"), unit, (unit * 826) / 558);
      gl.uniform2f(picture.u("screen"), W, H);
      gl.uniform1f(picture.u("solid"), solid);
      gl.uniform1i(picture.u("digits"), 1);
      gl.uniform1f(picture.u("time"), time);
      gl.uniform1f(picture.u("top"), POSTER_TOP);
      gl.uniform2f(picture.u("look"), mouse.yaw + (still ? 0 : 0.25 * Math.sin(time * 0.5)), mouse.pitch);
      const [deep, near, far] = POSTER[dark ? "dark" : "light"].map(rgb);
      gl.uniform3f(picture.u("deep"), ...deep);
      gl.uniform3f(picture.u("near"), ...near);
      gl.uniform3f(picture.u("far"), ...far);
      // De la pantalla a píxeles de la foto
      const k558 = unit / 279;
      const onPhoto = (x: number, y: number) => [279 + (x - centers[0].x) / k558, 413 - (y - centers[0].y) / k558] as const;
      let [lx, ly] = onPhoto(lens.x, lens.y);
      let size = 118 * mouse.force;
      const sweep = (time % 9) / 2.6;
      if (!still && size < 1 && time > 3 && sweep < 1) {
        // Sin cursor (o en el celular), la lupa cruza sola de vez en cuando
        [lx, ly] = [-90 + 740 * sweep, 330 + 170 * Math.sin(sweep * 5)];
        size = 100 * Math.min(1, Math.sin(sweep * Math.PI) * 3);
      }
      gl.uniform4f(picture.u("lens"), lx, ly, size, (age * 620) / k558);
      gl.uniform3f(picture.u("wave"), ...onPhoto(shock.x, shock.y), age < 2.4 ? 1 : 0);
      gl.bindVertexArray(card);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    const mindful = b === 4 ? clamp((t - 0.88) / 0.12) : a === 4 ? 1 - clamp(t / 0.1) : 0;
    if (mindful > 0) {
      const l = links.u;
      const alpha = mindful;
      gl.useProgram(links.program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix3fv(l("r"), false, rotation(4, time));
      gl.uniform2f(l("o"), centers[4].x, centers[4].y);
      gl.uniform2f(l("screen"), W, H);
      gl.uniform1f(l("time"), time);
      gl.uniform1f(l("dpr"), dpr);
      gl.bindVertexArray(net.vao);
      gl.uniform4f(l("tint"), ...palette[INK], alpha * 0.42);
      gl.uniform1i(l("round"), 0);
      gl.drawArrays(gl.LINES, 0, net.lines);
      gl.uniform4f(l("tint"), ...palette[INK], alpha);
      gl.uniform1i(l("round"), 1);
      gl.drawArrays(gl.POINTS, net.lines, net.pulses);
    }
    if (b === 5 && t > 0.88 && web) {
      const w = wires.u;
      const alpha = (t - 0.88) / 0.12;
      gl.useProgram(wires.program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix3fv(w("r"), false, rotation(5, time));
      gl.uniform2f(w("o"), centers[5].x, centers[5].y);
      gl.uniform2f(w("screen"), W, H);
      gl.uniform1f(w("time"), time);
      gl.uniform1f(w("dpr"), dpr);
      gl.uniform1i(w("acts"), 2);
      gl.uniform4f(w("tint"), ...palette[VIOLET], alpha);
      gl.bindVertexArray(web.vao);
      gl.uniform1i(w("round"), 0);
      gl.drawArrays(gl.LINES, 0, web.lines);
      if (!still) {
        gl.uniform1i(w("round"), 1);
        gl.drawArrays(gl.POINTS, web.lines, web.pulses);
      }
    }
    gl.bindVertexArray(null);
  }

  const aim = { x: 0, y: 0 };
  function loop() {
    raf = 0;
    const live = mouse.on ? 1 : 0;
    mouse.force += (live - mouse.force) * 0.08;
    lens.x += (mouse.x - lens.x) * 0.22;
    lens.y += (mouse.y - lens.y) * 0.22;
    mouse.yaw += (aim.x * live - mouse.yaw) * 0.06;
    mouse.pitch += (aim.y * live - mouse.pitch) * 0.06;
    if (progress().k === 4) light();
    draw();
    if (!still) wake();
  }
  function wake() {
    if (!raf && visible) raf = requestAnimationFrame(loop);
  }

  const onScroll = () => {
    const p = -story.getBoundingClientRect().top / innerHeight;
    story.classList.toggle("away", p > 0.07);
    // En vertical el texto está fijo bajo el dibujo: se esconde mientras los puntos viajan
    const tall = innerWidth < 768 || innerWidth <= innerHeight;
    steps.forEach((s, i) => s.classList.toggle("on", Math.abs(p - i - 1) < (tall && i < steps.length - 1 ? 0.3 : 0.5)));
    wake();
  };

  build();
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  // Repinta en el acto para que el círculo del cambio de tema muestre los colores nuevos
  new MutationObserver(draw).observe(root, { attributeFilter: ["data-theme"] });
  new IntersectionObserver((all) => { const e = all[all.length - 1]; visible = e.isIntersecting; wake(); }).observe(canvas);

  let width = innerWidth;
  let timer = 0;
  addEventListener("resize", () => {
    // En móvil la barra del navegador cambia el alto sin parar: solo interesa el ancho
    if (innerWidth === width && innerWidth < 768) return;
    width = innerWidth;
    clearTimeout(timer);
    timer = window.setTimeout(build, 120);
  });

  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); visible = false; story.classList.add("photo"); });

  const point = (e: PointerEvent | MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left - W / 2, y: H / 2 - (e.clientY - box.top) };
  };
  if (!still) {
    story.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const p = point(e);
      const center = centers[progress().k + Math.round(progress().t)];
      if (mouse.force < 0.02) Object.assign(lens, p);
      Object.assign(mouse, p, { on: true });
      aim.x = clamp((p.x - center.x) / (W * 0.4), -1, 1);
      aim.y = clamp((center.y - p.y) / (H * 0.5), -1, 1);
    });
    story.addEventListener("pointerleave", () => { mouse.on = false; });
    // Un clic en cualquier parte del dibujo lanza una onda
    story.addEventListener("click", (e) => {
      if ((e.target as Element).closest("a, button, [data-pad]")) return;
      Object.assign(shock, point(e), { at: performance.now() });
    });
  }

  return {
    connect(list: Edge[]) { edges = list; weave(); wake(); },
    /** Brillo de cada neurona, de 0 a 1; vacío las apaga. */
    think(values: number[] | null) {
      goal.set(values ?? new Array(NEURONS.length).fill(0));
      if (still) { light(true); draw(); }
    },
  };
}
