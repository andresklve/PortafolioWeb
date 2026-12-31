/**
 * Entrena desde cero la red de "Dibuja un número" y guarda sus pesos en src/lib/digits.json.
 * No usa datos de nadie: deforma trazos escritos por código. Se prueba con tipografías manuscritas del sistema,
 * que nunca ve al entrenar.
 * Uso: node scripts/train-digits.mjs (Node 22.18 o superior, unos minutos)
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { SIDE, rasterize, smooth, templates } from "../src/lib/strokes.ts";

const SIZES = [SIDE * SIDE, 96, 48, 10];
const [STEPS, BATCH] = [9000, 64];
let seed = 5;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const pick = (a) => a[Math.floor(rnd() * a.length)];

/** Un dígito escrito "a mano": puntos temblorosos, ondas, giro, inclinación, proporción y grosor al azar. */
function sample() {
  const digit = Math.floor(rnd() * 10);
  const shake = 0.012 + rnd() * 0.035;
  const [turn, slant, wide] = [normal() * 0.13, normal() * 0.18, Math.exp(normal() * 0.24)];
  const wave = [0, 1].map(() => [normal() * 0.03, 2 + rnd() * 5, rnd() * 7]);
  const strokes = pick(templates[digit]).map((s) => {
    const [ox, oy] = [normal() * 0.018, normal() * 0.018];
    return smooth(s.map(([x, y]) => {
      let [u, v] = [x - 0.5 + ox + normal() * shake, y - 0.5 + oy + normal() * shake];
      u += wave[0][0] * Math.sin(v * wave[0][1] + wave[0][2]);
      v += wave[1][0] * Math.sin(u * wave[1][1] + wave[1][2]);
      u = (u - slant * v) * wide;
      return [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn)];
    }), 4);
  });
  return { digit, image: rasterize(strokes, 0.55 + rnd() * 1.1) };
}

const layers = SIZES.slice(1).map((n, l) => {
  const m = SIZES[l];
  const w = Float32Array.from({ length: n * m }, () => normal() * Math.sqrt(2 / m));
  return { n, m, w, b: new Float32Array(n), gw: new Float32Array(n * m), gb: new Float32Array(n), mw: new Float32Array(n * m), vw: new Float32Array(n * m), mb: new Float32Array(n), vb: new Float32Array(n) };
});
function forward(x) {
  const out = [x];
  layers.forEach(({ n, m, w, b }, l) => {
    const a = out[l], y = Float32Array.from(b);
    for (let j = 0; j < m; j++) if (a[j]) for (let i = 0; i < n; i++) y[i] += w[i * m + j] * a[j];
    if (l < layers.length - 1) for (let i = 0; i < n; i++) y[i] = Math.max(0, y[i]);
    out.push(y);
  });
  const last = out.at(-1), top = Math.max(...last);
  const e = last.map((v) => Math.exp(v - top)), sum = e.reduce((s, v) => s + v, 0);
  out[out.length - 1] = e.map((v) => v / sum);
  return out;
}

for (let step = 1; step <= STEPS; step++) {
  let loss = 0;
  for (let k = 0; k < BATCH; k++) {
    const { digit, image } = sample();
    const out = forward(image);
    let delta = Float32Array.from(out.at(-1), (v, i) => v - (i === digit ? 0.955 : 0.005));
    loss -= Math.log(out.at(-1)[digit] + 1e-9);
    for (let l = layers.length - 1; l >= 0; l--) {
      const { n, m, w, gw, gb } = layers[l];
      const a = out[l], back = new Float32Array(m);
      for (let i = 0; i < n; i++) gb[i] += delta[i];
      for (let j = 0; j < m; j++) if (a[j]) for (let i = 0; i < n; i++) { back[j] += w[i * m + j] * delta[i]; gw[i * m + j] += delta[i] * a[j]; }
      delta = back; // con ReLU, las neuronas apagadas no reciben nada
    }
  }
  const rate = 0.002 * 0.5 * (1 + Math.cos((Math.PI * step) / STEPS)) + 1e-5;
  const [c1, c2] = [1 - 0.9 ** step, 1 - 0.999 ** step];
  const adam = (w, g, m, v, decay) => {
    for (let i = 0; i < w.length; i++) {
      const d = g[i] / BATCH + decay * w[i];
      m[i] = 0.9 * m[i] + 0.1 * d;
      v[i] = 0.999 * v[i] + 0.001 * d * d;
      w[i] -= (rate * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
      g[i] = 0;
    }
  };
  for (const l of layers) { adam(l.w, l.gw, l.mw, l.vw, 1e-4); adam(l.b, l.gb, l.mb, l.vb, 0); }
  if (step % 1500 === 0) console.log("paso", step, "pérdida", (loss / BATCH).toFixed(3));
}

const guess = (x) => { const p = forward(x).at(-1); return p.indexOf(Math.max(...p)); };
let hits = 0;
for (let i = 0; i < 5000; i++) { const s = sample(); hits += guess(s.image) === s.digit; }
console.log("trazos nuevos:", (hits / 50).toFixed(1) + " %");

// Prueba independiente: letras manuscritas del sistema
const FONTS = ["Bradley Hand", "Noteworthy", "Chalkboard", "Chalkduster", "Marker Felt", "Comic Sans MS", "Helvetica Neue", "Kohinoor Devanagari", "Trattatello", "Skia"];
let [good, total] = [0, 0];
for (const font of FONTS) {
  let row = "";
  for (let d = 0; d < 10; d++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#000"/><text x="150" y="220" font-size="200" text-anchor="middle" fill="#fff" font-family="${font}">${d}</text></svg>`;
    const cut = await sharp(Buffer.from(svg)).trim().resize(SIDE - 2, SIDE - 2, { fit: "contain", background: "#000" }).extend({ top: 1, bottom: 1, left: 1, right: 1, background: "#000" }).toColourspace("b-w").raw().toBuffer();
    const g = guess(Float32Array.from(cut, (v) => v / 255));
    row += g; good += g === d; total++;
  }
  console.log(font.padEnd(22), row);
}
console.log("tipografías:", good, "de", total);

// Pesos en 8 bits: el archivo pesa unos 60 KB
const pack = (w) => {
  const scale = Math.max(...w.map(Math.abs)) / 127;
  return { scale: Number(scale.toPrecision(6)), data: Buffer.from(Int8Array.from(w, (v) => Math.round(v / scale)).buffer).toString("base64") };
};
writeFileSync(new URL("../src/lib/digits.json", import.meta.url), JSON.stringify({ sizes: SIZES, layers: layers.map(({ w, b }) => ({ ...pack(w), b: [...b].map((v) => Number(v.toFixed(4))) })) }) + "\n");
