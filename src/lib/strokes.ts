/** Trazos de los dígitos y cómo los lee la red. Lo usan la página y el script que la entrena. */
export type Stroke = [number, number][]; // puntos de 0 a 1, con y hacia abajo
export const SIDE = 20; // la red ve una imagen de 20 × 20

const ring = (x: number, y: number, rx: number, ry: number, from = -90, to = 270): Stroke =>
  Array.from({ length: 13 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180;
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });

/** Varias formas de escribir cada dígito. La primera es la que se dibuja sola en la portada. */
export const templates: Stroke[][][] = [
  [[ring(0.5, 0.5, 0.3, 0.45)], [ring(0.5, 0.5, 0.42, 0.45)], [ring(0.5, 0.5, 0.33, 0.45, -60, 285)]],
  [
    [[[0.32, 0.25], [0.45, 0.15], [0.55, 0.05]], [[0.55, 0.05], [0.55, 0.5], [0.55, 0.95]]],
    [[[0.5, 0.05], [0.5, 0.5], [0.5, 0.95]]],
    [[[0.25, 0.3], [0.4, 0.18], [0.52, 0.05]], [[0.52, 0.05], [0.52, 0.95]], [[0.25, 0.95], [0.8, 0.95]]],
  ],
  [
    [[[0.2, 0.28], [0.3, 0.1], [0.52, 0.05], [0.75, 0.16], [0.75, 0.36], [0.55, 0.6], [0.2, 0.95]], [[0.2, 0.95], [0.5, 0.94], [0.82, 0.94]]],
    [[[0.18, 0.2], [0.4, 0.05], [0.7, 0.12], [0.72, 0.38], [0.5, 0.68], [0.25, 0.9], [0.16, 0.82], [0.3, 0.76], [0.55, 0.9], [0.85, 0.9]]],
    [[[0.2, 0.12], [0.5, 0.05], [0.72, 0.22], [0.62, 0.5], [0.2, 0.95]], [[0.2, 0.95], [0.8, 0.95]]],
  ],
  [
    [[[0.22, 0.14], [0.45, 0.05], [0.72, 0.14], [0.7, 0.36], [0.44, 0.47]], [[0.44, 0.47], [0.74, 0.55], [0.8, 0.76], [0.55, 0.95], [0.2, 0.86]]],
    [[[0.2, 0.06], [0.76, 0.06]], [[0.76, 0.06], [0.45, 0.42]], [[0.45, 0.42], [0.76, 0.52], [0.78, 0.78], [0.5, 0.95], [0.18, 0.86]]],
  ],
  [
    [[[0.6, 0.05], [0.4, 0.36], [0.15, 0.66]], [[0.15, 0.66], [0.88, 0.66]], [[0.66, 0.36], [0.66, 0.95]]],
    [[[0.25, 0.05], [0.2, 0.3], [0.2, 0.52]], [[0.2, 0.52], [0.8, 0.52]], [[0.74, 0.05], [0.74, 0.95]]],
    [[[0.68, 0.05], [0.15, 0.66]], [[0.15, 0.66], [0.9, 0.66]], [[0.68, 0.05], [0.68, 0.95]]],
  ],
  [
    [[[0.76, 0.06], [0.3, 0.06]], [[0.3, 0.06], [0.25, 0.44]], [[0.25, 0.44], [0.5, 0.36], [0.77, 0.5], [0.77, 0.78], [0.5, 0.95], [0.2, 0.86]]],
    [[[0.78, 0.08], [0.45, 0.06], [0.3, 0.14], [0.26, 0.38], [0.5, 0.42], [0.76, 0.58], [0.72, 0.84], [0.45, 0.95], [0.2, 0.88]]],
  ],
  [
    [[[0.68, 0.06], [0.42, 0.24], [0.25, 0.55], [0.28, 0.84], [0.52, 0.95], [0.75, 0.8], [0.7, 0.58], [0.48, 0.5], [0.27, 0.66]]],
    [[[0.45, 0.05], [0.25, 0.4], [0.22, 0.75]], ring(0.48, 0.74, 0.26, 0.21, 180, 540)],
    [[[0.74, 0.14], [0.52, 0.05], [0.3, 0.24], [0.23, 0.6], [0.32, 0.88], [0.55, 0.95], [0.77, 0.78], [0.66, 0.55], [0.42, 0.54], [0.25, 0.7]]],
  ],
  [
    [[[0.18, 0.07], [0.82, 0.07]], [[0.82, 0.07], [0.58, 0.45], [0.42, 0.95]]],
    [[[0.18, 0.07], [0.82, 0.07]], [[0.82, 0.07], [0.42, 0.95]], [[0.34, 0.5], [0.76, 0.5]]],
    [[[0.18, 0.2], [0.2, 0.08]], [[0.2, 0.08], [0.8, 0.07]], [[0.8, 0.07], [0.52, 0.5], [0.46, 0.95]]],
  ],
  [
    [ring(0.5, 0.27, 0.22, 0.22, 90, 450), ring(0.5, 0.72, 0.28, 0.23, -90, 270)],
    [[[0.72, 0.18], [0.5, 0.05], [0.28, 0.2], [0.5, 0.46], [0.76, 0.72], [0.5, 0.95], [0.24, 0.74], [0.5, 0.48], [0.74, 0.24], [0.68, 0.12]]],
  ],
  [
    [ring(0.48, 0.3, 0.25, 0.25, 0, -360), [[0.73, 0.28], [0.72, 0.6], [0.66, 0.95]]],
    [ring(0.48, 0.3, 0.25, 0.25, 0, -360), [[0.73, 0.28], [0.74, 0.7], [0.55, 0.95], [0.26, 0.87]]],
    [[[0.72, 0.2], [0.48, 0.05], [0.25, 0.26], [0.42, 0.5], [0.7, 0.3], [0.73, 0.2], [0.7, 0.6], [0.56, 0.95]]],
  ],
];

/** Curva suave que pasa por todos los puntos (Catmull-Rom). */
export function smooth(s: Stroke, steps = 6): Stroke {
  if (s.length < 3) return s;
  const out: Stroke = [];
  for (let i = 0; i < s.length - 1; i++) {
    const [a, b, c, d] = [s[Math.max(0, i - 1)], s[i], s[i + 1], s[Math.min(s.length - 1, i + 2)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)) as [number, number]);
    }
  }
  out.push(s[s.length - 1]);
  return out;
}

/** Centra el dibujo, lo lleva a un tamaño fijo y lo pinta en 20 × 20 con bordes suaves. */
export function rasterize(strokes: Stroke[], thick = 1): Float32Array {
  const image = new Float32Array(SIDE * SIDE);
  const all = strokes.flat();
  if (!all.length) return image;
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = (SIDE - 4) / Math.max(x1 - x0, y1 - y0, 1e-3);
  const to = ([x, y]: [number, number]) => [(x - (x0 + x1) / 2) * scale + SIDE / 2, (y - (y0 + y1) / 2) * scale + SIDE / 2];
  const reach = thick + 0.7;
  for (const s of strokes)
    for (let i = 0; i < Math.max(1, s.length - 1); i++) {
      const [ax, ay] = to(s[i]);
      const [bx, by] = to(s[Math.min(i + 1, s.length - 1)]);
      const [dx, dy] = [bx - ax, by - ay];
      const long = dx * dx + dy * dy || 1e-9;
      for (let r = Math.max(0, Math.floor(Math.min(ay, by) - reach)); r < Math.min(SIDE, Math.max(ay, by) + reach); r++)
        for (let c = Math.max(0, Math.floor(Math.min(ax, bx) - reach)); c < Math.min(SIDE, Math.max(ax, bx) + reach); c++) {
          const t = Math.min(1, Math.max(0, ((c + 0.5 - ax) * dx + (r + 0.5 - ay) * dy) / long));
          const v = Math.min(1, reach - Math.hypot(c + 0.5 - ax - t * dx, r + 0.5 - ay - t * dy));
          if (v > image[r * SIDE + c]) image[r * SIDE + c] = v;
        }
    }
  return image;
}
