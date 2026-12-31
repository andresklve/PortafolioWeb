import earth from "./earth.json";

/**
 * Planeta de puntos: el lado iluminado es donde ahora mismo es de día, y las señales viajan hasta Lima.
 * Las costas vienen de Natural Earth (dominio público), ya convertidas a un bit por punto.
 */
type Vec3 = [number, number, number];

const RAD = Math.PI / 180;
const LIMA = { lat: -12.05, lon: -77.04 };
const CITIES = [
  [4.7, -74.1], [19.4, -99.1], [40.7, -74], [-23.5, -46.6], [-34.6, -58.4], [40.4, -3.7], [39.7, -105],
  [51.5, -0.1], [6.5, 3.4], [43.7, -79.4], [25.8, -80.2], [-33.9, 18.4], [37.8, -122.4], [-33.4, -70.7],
];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const toVec = (lat: number, lon: number): Vec3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lima = toVec(LIMA.lat, LIMA.lon);

/** Dirección del Sol ahora: de ahí sale qué mitad del planeta tiene luz. */
function sunlight(): Vec3 {
  const now = new Date();
  const day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5;
  const hours = now.getUTCHours() + now.getUTCMinutes() / 60;
  return toVec(-23.44 * Math.cos(((day + 10) / 365) * 2 * Math.PI), (12 - hours) * 15);
}

export function createGlobe(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bits = Uint8Array.from(atob(earth.land), (c) => c.charCodeAt(0));
  const home = new Set(earth.peru);
  const land: { v: Vec3; peru: boolean }[] = [];
  for (let i = 0; i < earth.count; i++) {
    if (!(bits[i >> 3] & (1 << (i & 7)))) continue;
    const y = 1 - (2 * (i + 0.5)) / earth.count;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    land.push({ v: [r * Math.sin(a), y, r * Math.cos(a)], peru: home.has(i) });
  }

  const arc = (lat: number, lon: number) => {
    const from = toVec(lat, lon);
    const angle = Math.acos(clamp(dot(from, lima), -1, 1));
    // Arco sobre el círculo máximo: más alto cuanto más lejos
    const at = (t: number): Vec3 => {
      const [a, b] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
      const up = 1 + Math.sin(Math.PI * t) * (0.06 + angle * 0.16);
      return [0, 1, 2].map((k) => (from[k] * a + lima[k] * b) * up) as Vec3;
    };
    const path = Array.from({ length: 49 }, (_, i) => at(i / 48));
    return { path, offset: 0 };
  };
  const arcs = CITIES.map(([lat, lon]) => arc(lat, lon));
  arcs.forEach((a, i) => (a.offset = (i * 0.618) % 1));

  const rest = { yaw: 62 * RAD, pitch: 6 * RAD }; // deja al Perú un poco a la izquierda y el Atlántico a la vista
  let yaw = rest.yaw - (still ? 0 : 3.4), pitch = rest.pitch, spinX = 0, spinY = 0, idle = 9;
  let W = 0, H = 0, R = 0;
  let css: Record<string, string> = {};
  let tint = "", hot = 0, sun = sunlight(), pulse = 0;
  let drag: { x: number; y: number; at: number } | null = null;
  let last = performance.now(), raf = 0, visible = true;
  const born = last;

  const paint = () => {
    const style = getComputedStyle(document.documentElement);
    css = Object.fromEntries(["bg", "ink", "accent", "blue", "amber", "line", "land"].map((k) => [k, style.getPropertyValue(`--${k}`).trim()]));
  };
  const measure = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.42;
  };

  function draw(now: number) {
    const time = (now - born) / 1000;
    const grow = still ? 1 : 1 - (1 - clamp(time / 1.4)) ** 4;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const r = R * (0.6 + 0.4 * grow);
    const [ox, oy] = [W / 2, H / 2];
    const turn = ([x, y, z]: Vec3): Vec3 => {
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
    };
    const signal = tint || css.accent;

    g.clearRect(0, 0, W, H);
    g.globalAlpha = grow;
    // Cuerpo del planeta, con la luz del lado donde es de día
    const light = turn(sun);
    const body = g.createRadialGradient(ox + light[0] * r * 0.8, oy - light[1] * r * 0.8, r * 0.05, ox, oy, r * 1.5);
    body.addColorStop(0, css.land);
    body.addColorStop(1, css.bg);
    g.fillStyle = body;
    g.strokeStyle = css.line;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(ox, oy, r, 0, 7);
    g.fill();
    g.stroke();

    // Puntos agrupados por color y profundidad: un solo trazo por grupo
    const groups = new Map<string, number[]>();
    for (const p of land) {
      const [x, y, z] = turn(p.v);
      if (z < 0.02) continue;
      const lit = dot(p.v, sun) > 0;
      const key = `${p.peru ? "p" : lit ? "d" : "n"}${Math.min(3, Math.floor(z * 4))}`;
      let list = groups.get(key);
      if (!list) groups.set(key, (list = []));
      list.push(ox + x * r, oy - y * r);
    }
    for (const [key, list] of groups) {
      const depth = +key[1];
      const peru = key[0] === "p";
      g.fillStyle = peru ? signal : key[0] === "d" ? css.amber : css.blue;
      g.globalAlpha = grow * (peru ? 1 : 0.45 + depth * 0.18);
      const size = (r / 330) * (peru ? 2.9 : 1.05 + depth * 0.3);
      g.beginPath();
      for (let i = 0; i < list.length; i += 2) {
        g.moveTo(list[i] + size, list[i + 1]);
        g.arc(list[i], list[i + 1], size, 0, 7);
      }
      g.fill();
    }

    // Señales hacia Lima
    g.lineCap = "butt";
    for (const a of arcs) {
      const cycle = still ? 0.55 : (time * (0.16 + hot * 0.14) + a.offset) % 1;
      const head = still ? 1 : clamp(cycle / 0.62);
      const tail = still ? 0 : clamp((cycle - 0.3) / 0.62);
      for (let i = 0; i < a.path.length - 1; i++) {
        const t = i / (a.path.length - 1);
        const p = turn(a.path[i]);
        const q = turn(a.path[i + 1]);
        // Oculto si queda detrás del planeta
        if (p[2] < 0 && Math.hypot(p[0], p[1]) < 1) continue;
        const on = t >= tail && t <= head;
        g.globalAlpha = grow * (on ? 0.25 + 0.75 * clamp(1 - (head - t) * 2.2) : 0.07 + hot * 0.12);
        g.strokeStyle = signal;
        g.lineWidth = on ? 2 : 1;
        g.beginPath();
        g.moveTo(ox + p[0] * r, oy - p[1] * r);
        g.lineTo(ox + q[0] * r, oy - q[1] * r);
        g.stroke();
      }
      const start = turn(a.path[0]);
      if (start[2] > 0) {
        g.globalAlpha = grow * 0.7;
        g.fillStyle = signal;
        g.beginPath();
        g.arc(ox + start[0] * r, oy - start[1] * r, 2.6, 0, 7);
        g.fill();
      }
    }

    const at = turn(lima);
    if (at[2] > 0) {
      const [x, y] = [ox + at[0] * r, oy - at[1] * r];
      g.strokeStyle = signal;
      for (const phase of still ? [0.4] : [0, 0.5]) {
        const q = (time * 0.6 + phase) % 1;
        g.globalAlpha = (1 - q) * 0.8 * grow;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, 6 + q * (30 + pulse * 40), 0, 7);
        g.stroke();
      }
      g.globalAlpha = grow * clamp(at[2] * 4);
      g.fillStyle = css.bg;
      g.beginPath();
      g.arc(x, y, 8, 0, 7);
      g.fill();
      g.fillStyle = css.ink;
      g.beginPath();
      g.arc(x, y, 5, 0, 7);
      g.fill();
      // Etiqueta
      g.font = `500 16px ${getComputedStyle(document.body).fontFamily}`;
      const width = g.measureText("Lima").width + 22;
      g.beginPath();
      g.roundRect(x - width - 14, y - 15, width, 30, 15);
      g.fill();
      g.fillStyle = css.bg;
      g.textBaseline = "middle";
      g.fillText("Lima", x - width - 3, y + 1);
    }
    g.globalAlpha = 1;
  }

  function loop(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    hot += ((tint ? 1 : 0) - hot) * Math.min(1, dt * 6);
    pulse *= Math.exp(-2 * dt);
    if (!drag) {
      idle += dt;
      yaw += spinX * dt;
      pitch = clamp(pitch + spinY * dt, -1.2, 1.2);
      spinX *= Math.exp(-1.7 * dt);
      spinY *= Math.exp(-1.7 * dt);
      if (idle > 2.2) {
        // Tras un rato sin tocarlo, regresa al Perú por el camino corto
        const goal = rest.yaw + Math.sin((now - born) / 5200) * 0.32;
        const turns = Math.round((yaw - goal) / (2 * Math.PI)) * 2 * Math.PI;
        const pull = Math.min(1, dt * 1.6);
        yaw += (goal + turns - yaw) * pull;
        pitch += (rest.pitch - pitch) * pull;
      }
    }
    draw(now);
    if (visible && !still) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointerdown", (e) => {
    const box = canvas.getBoundingClientRect();
    if (e.button || Math.hypot(e.clientX - box.left - W / 2, e.clientY - box.top - H / 2) > R * 1.15) return;
    drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    spinX = spinY = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("held");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dt = Math.max(8, e.timeStamp - drag.at) / 1000;
    const dx = (e.clientX - drag.x) / R, dy = (e.clientY - drag.y) / R;
    yaw += dx;
    pitch = clamp(pitch + dy, -1.2, 1.2);
    spinX = clamp(dx / dt, -9, 9);
    spinY = clamp(dy / dt, -5, 5);
    drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (still) draw(performance.now());
  });
  const drop = (e: PointerEvent) => {
    if (drag && e.timeStamp - drag.at > 90) spinX = spinY = 0;
    drag = null;
    idle = 0;
    canvas.classList.remove("held");
  };
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);

  paint();
  measure();
  draw(last);
  wake();
  new ResizeObserver(() => { measure(); draw(performance.now()); }).observe(canvas);
  new MutationObserver(() => { paint(); draw(performance.now()); }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); if (visible) wake(); }).observe(canvas);
  setInterval(() => (sun = sunlight()), 60_000);

  return {
    /** Tiñe las señales con el color de un canal de contacto; vacío vuelve al rojo. */
    tune(color: string) {
      tint = color;
      if (color) {
        pulse = 1;
        idle = Math.max(idle, 3);
      }
      if (still) draw(performance.now());
    },
  };
}
