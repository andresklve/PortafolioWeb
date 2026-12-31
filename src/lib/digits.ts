/** La red de "Dibuja un número": 400 píxeles → 96 → 48 → 10 respuestas. Los pesos salen de scripts/train-digits.mjs. */
import model from "./digits.json";
import { rasterize, type Stroke } from "./strokes";

export type Edge = { from: number; to: number; layer: number; weight: number };
const { sizes } = model;
const layers = model.layers.map(({ scale, data, b }) => ({ w: Int8Array.from(atob(data), (c) => (c.charCodeAt(0) << 24) >> 24), scale, b }));

/** Lee el dibujo y devuelve el dígito, su probabilidad y el brillo (0 a 1) de las 554 neuronas, en orden. */
export function read(strokes: Stroke[]) {
  const image = rasterize(strokes);
  const glow = [...image];
  let a: ArrayLike<number> = image;
  layers.forEach(({ w, scale, b }, l) => {
    const m = sizes[l];
    const y = b.map((bias, i) => { let z = 0; for (let j = 0; j < m; j++) z += w[i * m + j] * a[j]; return bias + z * scale; });
    const top = Math.max(...y);
    if (l < layers.length - 1) {
      a = y.map((v) => Math.max(0, v));
      glow.push(...Array.from(a, (v) => (top > 0 ? v / top : 0)));
    } else {
      const e = y.map((v) => Math.exp(v - top));
      const sum = e.reduce((s, v) => s + v, 0);
      a = e.map((v) => v / sum);
      glow.push(...Array.from(a));
    }
  });
  const sure = Math.max(...Array.from(a));
  return { digit: Array.from(a).indexOf(sure), sure, glow };
}

/** Las conexiones más fuertes que llegan a cada neurona; dibujarlas todas sería una mancha. */
export function edges(): Edge[] {
  let start = 0;
  return layers.flatMap(({ w }, l) => {
    const m = sizes[l];
    const from = start;
    start += m;
    return Array.from({ length: sizes[l + 1] }, (_, i) => {
      const row = Array.from(w.subarray(i * m, i * m + m), (v, j) => ({ j, v }));
      const best = row.sort((p, q) => q.v - p.v).slice(0, [5, 6, 10][l]);
      return best.map(({ j, v }) => ({ from: from + j, to: start + i, layer: l, weight: Math.max(0, v) / Math.max(1, best[0].v) }));
    }).flat();
  });
}
