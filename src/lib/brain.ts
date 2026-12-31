/** Cerebro 3D hecho de puntos: hemisferios con surcos, cerebelo y tronco. El frente mira a la izquierda. */
export type Brain = {
  /** posición (x, y, z) y normal (nx, ny, nz) de cada punto */
  data: Float32Array;
  /** 0 frontal, 1 parietal, 2 temporal, 3 occipital, 4 cerebelo, 5 tronco */
  region: Uint8Array;
  nodes: number[];
  links: [number, number][];
};

const FIELDS = 6;
export const at = (i: number) => i * FIELDS;

/** Laberinto de curvas: donde vale casi 0 hay un surco. */
function fold(x: number, y: number, z: number) {
  const a = x * 7.6 + 0.9 * Math.sin(y * 4.3 + 1.1);
  const b = y * 8.4 + 0.9 * Math.sin(z * 4.9 + 2.3);
  const c = z * 7.6 + 0.9 * Math.sin(x * 4.1 + 0.4);
  return Math.abs(Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) + Math.sin(c) * Math.cos(a));
}

export function createBrain(count: number, rnd: () => number): Brain {
  const data = new Float32Array(count * FIELDS);
  const region = new Uint8Array(count);
  let i = 0;
  while (i < count) {
    // Dirección al azar en la esfera
    const w = rnd() * 2 - 1;
    const angle = rnd() * Math.PI * 2;
    const flat = Math.sqrt(1 - w * w);
    let [nx, ny, nz] = [flat * Math.cos(angle), flat * Math.sin(angle), w];

    let x: number, y: number, z: number;
    let zone = 5;
    const part = rnd();
    if (part < 0.82) {
      x = nx;
      y = ny * (ny > 0 ? 0.76 : 0.46);
      z = nz * 0.68;
      // Lóbulo temporal: bulto hacia abajo en el costado
      if (ny < 0) y -= 0.17 * Math.exp(-((x + 0.12) ** 2) / 0.12) * Math.min(1, Math.abs(z) * 2.2) * -ny;
      // La frente es más alta y la nuca cae
      y -= 0.1 * Math.max(0, x) ** 2;
      const lateral = -0.1 + 0.3 * x;
      const sylvian = Math.abs(y - lateral) < 0.032 && x > -0.72 && x < 0.38 && Math.abs(z) > 0.25;
      zone = y < lateral && x < 0.5 ? 2 : x > 0.62 ? 3 : x < -0.28 ? 0 : 1;
      const between = Math.abs(z) < 0.035;
      const depth = fold(x, y, z);
      if (sylvian || between || depth < 0.24) continue;
      const lift = 1 + 0.035 * Math.min(1, depth);
      x *= lift; y *= lift; z *= lift;
      ny /= 0.76; nz /= 0.68;
    } else if (part < 0.955) {
      x = 0.56 + nx * 0.36;
      y = -0.62 + ny * 0.23;
      z = nz * 0.46;
      if (y > -0.5) continue; // esa parte queda dentro de los hemisferios
      if (Math.sin((y + 0.25 * (x - 0.56)) * 85) < -0.15) continue;
      ny /= 0.6;
      zone = 4;
    } else {
      const t = rnd();
      const r = 0.13 - t * 0.04;
      const ring = Math.hypot(nx, nz) || 1;
      nx /= ring; nz /= ring; ny = 0;
      x = 0.16 + t * 0.12 + nx * r;
      y = -0.5 - t * 0.5;
      z = nz * r;
    }
    const n = Math.hypot(nx, ny, nz) || 1;
    region[i] = zone;
    data.set([x, y, z, nx / n, ny / n, nz / n], at(i++));
  }

  // Red neuronal: nodos repartidos y unidos con sus vecinos más cercanos
  const nodes: number[] = [];
  for (let tries = 0; nodes.length < 64 && tries < 6000; tries++) {
    const k = Math.floor(rnd() * count);
    const o = at(k);
    if (data[o + 1] < -0.45) continue;
    if (nodes.every((m) => distance(data, at(m), o) > 0.19)) nodes.push(k);
  }
  const links: [number, number][] = [];
  const seen = new Set<string>();
  for (const a of nodes) {
    const near = nodes.filter((b) => b !== a).sort((b, c) => distance(data, at(a), at(b)) - distance(data, at(a), at(c)));
    for (const b of near.slice(0, 3)) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!seen.has(key)) links.push([a, b]);
      seen.add(key);
    }
  }
  return { data, region, nodes, links };
}

function distance(d: Float32Array, a: number, b: number) {
  return Math.hypot(d[a] - d[b], d[a + 1] - d[b + 1], d[a + 2] - d[b + 2]);
}
