/**
 * Entrena la red pequeña que se ve en Rikuy y guarda sus pesos en src/lib/autoencoder.json.
 * Aprende a reconstruir compras normales inventadas; lo que no sabe reconstruir es sospechoso.
 * Uso: node scripts/train-autoencoder.mjs (Node 22.18 o superior)
 */
import { writeFileSync } from "node:fs";
import { encode, features, purchases } from "../src/lib/purchases.ts";

const SIZES = [8, 6, 3, 6, 8];
let seed = 11;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

// Tres causas ocultas (tamaño de la compra, momento del día y actividad) explican casi todo lo normal
const sample = () => {
  const [size, time, busy] = [normal(), normal(), normal()];
  const amount = Math.exp(3.8 + 0.8 * size + 0.12 * normal());
  return encode({
    amount,
    hour: Math.min(23, Math.max(7, 15 + 3.4 * time)),
    km: Math.exp(1.1 + 0.8 * size + 0.25 * normal()),
    recent: Math.max(0, Math.round(0.4 + 0.6 * busy + 0.2 * normal())),
    gap: Math.exp(2.3 - 0.6 * busy + 0.15 * normal()),
    ratio: Math.exp(0.12 * normal()),
    device: Math.exp(6 + 0.12 * normal()),
    visits: Math.exp(2.7 - 0.8 * size + 0.2 * normal()),
  });
};
const raw = Array.from({ length: 6000 }, sample);
const mean = features.map((_, j) => raw.reduce((s, r) => s + r[j], 0) / raw.length);
const std = features.map((_, j) => Math.max(0.25, Math.sqrt(raw.reduce((s, r) => s + (r[j] - mean[j]) ** 2, 0) / raw.length)));
const scale = (r) => r.map((v, j) => (v - mean[j]) / std[j]);
const data = raw.map(scale);
const [train, test] = [data.slice(0, 5000), data.slice(5000)];

const layers = SIZES.slice(1).map((n, l) => ({
  w: Array.from({ length: n }, () => Array.from({ length: SIZES[l] }, () => normal() / Math.sqrt(SIZES[l]))),
  b: Array(n).fill(0),
}));
const forward = (x) => {
  const out = [x];
  layers.forEach(({ w, b }, l) => out.push(w.map((row, i) => {
    const z = row.reduce((s, v, j) => s + v * out[l][j], b[i]);
    return l === layers.length - 1 ? z : Math.tanh(z);
  })));
  return out;
};
const error = (x) => { const y = forward(x).at(-1); return x.reduce((s, v, j) => s + (v - y[j]) ** 2, 0) / x.length; };

const EPOCHS = 60;
for (let e = 0; e < EPOCHS; e++) {
  const rate = 0.02 * (1 - e / EPOCHS) + 0.0005;
  for (const x of train) {
    const a = forward(x);
    let delta = a.at(-1).map((v, i) => v - x[i]);
    for (let l = layers.length - 1; l >= 0; l--) {
      const { w, b } = layers[l];
      const back = a[l].map((v, j) => delta.reduce((s, d, i) => s + d * w[i][j], 0) * (l ? 1 - v * v : 1));
      delta.forEach((d, i) => { b[i] -= rate * d; a[l].forEach((v, j) => { w[i][j] -= rate * d * v; }); });
      delta = back;
    }
  }
}
const errors = test.map(error).sort((a, b) => a - b);
const limit = errors[Math.floor(errors.length * 0.995)];
console.log("error medio", (errors.reduce((a, b) => a + b) / errors.length).toFixed(3), "· límite", limit.toFixed(3));
for (const p of purchases) {
  const x = scale(encode(p.data));
  const y = forward(x).at(-1);
  const miss = x.map((v, j) => Math.abs(v - y[j]));
  console.log(p.es.padEnd(38), error(x).toFixed(2).padStart(8), error(x) > limit ? `sospechosa: ${features[miss.indexOf(Math.max(...miss))].es}` : "normal", miss.map((m) => m.toFixed(1)).join(" "));
}
const round = (v) => Number(v.toFixed(4));
writeFileSync(new URL("../src/lib/autoencoder.json", import.meta.url), JSON.stringify({
  mean: mean.map(round), std: std.map(round), limit: round(limit),
  layers: layers.map(({ w, b }) => ({ w: w.map((r) => r.map(round)), b: b.map(round) })),
}) + "\n");
