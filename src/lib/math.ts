export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
/** Llega a 1 pasándose un poco; `beat` es qué tan rápido rebota. */
export const spring = (v: number, beat = 9) => (v <= 0 ? 0 : 1 - Math.exp(-6 * v) * Math.cos(beat * v));
