/**
 * Escena de Stack. Arriba, las herramientas flotan en una esfera 3D que se gira arrastrando.
 * Al bajar, la cámara la atraviesa y recorre un túnel con una parada por categoría.
 * El recorrido depende del scroll: se puede ir y volver.
 */
type Vec3 = readonly [number, number, number];
type Body = { el: HTMLElement; name: string; home: Vec3; x: number; y: number; z: number; s: number; o: number; seen: boolean; grow: number };
type Flow = { color: string; items: readonly string[] };

const SIZE = 96; // tamaño base del logo en CSS
const HOLD = 0.2; // parte del recorrido en que cada parada se queda quieta
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fibonacci = (count: number): Vec3[] =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    return [r * Math.cos(i * 2.39996), y, r * Math.sin(i * 2.39996)];
  });

export function createOrbit(root: HTMLElement, flows: readonly Flow[]) {
  const stage = root.querySelector<HTMLElement>("[data-stage]")!;
  const canvas = stage.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const intro = stage.querySelector<HTMLElement>("[data-intro]")!;
  const stops = [...stage.querySelectorAll<HTMLElement>("[data-stop]")];
  const index = stage.querySelector<HTMLElement>("[data-index]")!;
  const marks = [...index.querySelectorAll("a")];
  const elements = [...stage.querySelectorAll<HTMLElement>("[data-tool]")];
  const homes = fibonacci(elements.length);
  const bodies: Body[] = elements.map((el, i) => ({ el, name: el.dataset.tool!, home: homes[i], x: 0, y: 0, z: 0, s: 0, o: 0, seen: false, grow: 1 }));
  const byName = new Map(bodies.map((b) => [b.name, b]));
  const globe = fibonacci(900);
  // Puntos del túnel, siempre lejos del centro para no tapar el texto
  const tunnel = Array.from({ length: 520 }, (_, i) => {
    const angle = i * 2.39996;
    const far = 0.34 + ((i * 0.618) % 1) * 0.9;
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, z: (i * 0.7549) % 1, color: i % 5 };
  });

  let W = 0, H = 0, R = 0, unit = 1, start = { x: 0, y: 0 };
  let colors: string[] = [];
  let palette: Record<string, string> = {};
  let yaw = 0.4, pitch = -0.18, spinX = 0, spinY = 0;
  let turnX = 0, turnY = 0; // giro de los logos en las paradas, en grados
  let trip = 0, speed = 0;
  let hover: string | null = null;
  let last = performance.now(), raf = 0, visible = true;
  const born = last;
  const mouse = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let drag: { x: number; y: number; at: number } | null = null;

  const paint = () => {
    const css = getComputedStyle(document.documentElement);
    palette = Object.fromEntries(["ink", "accent", "blue", "green", "violet", "amber"].map((k) => [k, css.getPropertyValue(`--${k}`).trim()]));
    colors = Object.values(palette);
  };
  const measure = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W >= 900;
    R = wide ? Math.min(W * 0.235, H * 0.36) : Math.min(W * 0.37, H * 0.27);
    unit = clamp(R / 330, 0.5, 1.05);
    start = wide ? { x: W * 0.68, y: H * 0.52 } : { x: W / 2, y: H * 0.64 };
  };

  /** 0 = esfera, 1 = primera categoría, 2 = segunda... */
  const target = () => (still ? 0 : clamp((-root.getBoundingClientRect().top / (root.offsetHeight - innerHeight)) * stops.length, 0, stops.length));

  function step(dt: number) {
    const before = trip;
    trip += (target() - trip) * Math.min(1, dt * 8);
    speed += ((trip - before) / Math.max(dt, 0.001) - speed) * Math.min(1, dt * 10);
    look.x += (mouse.x - look.x) * Math.min(1, dt * 5);
    look.y += (mouse.y - look.y) * Math.min(1, dt * 5);
    if (drag || still) return;
    yaw += (0.16 * (hover ? 0.15 : 1) + spinX) * dt;
    pitch += spinY * dt + (-0.18 - pitch) * Math.min(1, dt * 0.6);
    turnX += spinX * 70 * dt;
    turnY += spinY * 70 * dt;
    // Al soltar siguen girando y terminan de frente
    const calm = Math.abs(spinX) + Math.abs(spinY) < 1.2 ? Math.min(1, dt * 2.6) : 0;
    turnX += (Math.round(turnX / 360) * 360 - turnX) * calm;
    turnY += (Math.round(turnY / 360) * 360 - turnY) * calm;
    spinX *= Math.exp(-1.8 * dt);
    spinY *= Math.exp(-1.8 * dt);
  }

  function render(now: number) {
    const time = (now - born) / 1000;
    const enter = clamp(trip / 0.85);
    const dive = enter * enter * (3 - 2 * enter);
    const cx = start.x + (W / 2 - start.x) * dive;
    const cy = start.y + (H / 2 - start.y) * dive;
    const camera = 3.4 - dive * 4.6; // distancia al centro de la esfera, en radios
    const [cosY, sinY, cosP, sinP] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const project = ([hx, hy, hz]: Vec3) => {
      const z0 = hz * cosY - hx * sinY;
      const z = z0 * cosP + hy * sinP;
      const d = camera - z;
      const f = 3.4 / Math.max(d, 0.05);
      return { x: cx + (hx * cosY + hz * sinY) * R * f, y: cy + (hy * cosP - z0 * sinP) * R * f, z, f, seen: d > 0.16 };
    };

    bodies.forEach((b, i) => {
      const p = project(b.home);
      const age = still ? 1 : clamp((time - 0.15 - i * 0.045) / 0.9);
      const born = 1 - (1 - age) ** 4;
      b.grow += ((hover === b.name ? 1.3 : 1) - b.grow) * 0.18;
      b.x = cx + (p.x - cx) * born;
      b.y = cy + (p.y - cy) * born;
      b.z = p.z;
      b.s = unit * 0.76 * p.f * born * b.grow;
      b.seen = p.seen && b.s < 9 && Math.abs(p.x - W / 2) < W && Math.abs(p.y - H / 2) < H;
      // De lejos se atenúan; muy cerca de la cámara se desvanecen
      b.o = b.seen ? (hover === b.name ? 1 : clamp(0.42 + 0.6 * (b.z + 1) * 0.7 + dive)) * clamp((4 - p.f) / 1.6 + 0.15) * born : 0;
      b.el.style.visibility = b.o > 0.01 ? "visible" : "hidden";
      if (b.o <= 0.01) return;
      b.el.style.transform = `translate3d(${b.x - SIZE / 2}px, ${b.y - SIZE / 2}px, 0) scale(${b.s.toFixed(4)})`;
      b.el.style.opacity = b.o.toFixed(3);
      b.el.style.setProperty("--name", hover === b.name ? "1" : (clamp((b.z + 0.05) * 3) * (1 - dive)).toFixed(2));
      b.el.style.zIndex = String(hover === b.name ? 200 : Math.round(b.z * 50) + 60);
    });

    g.clearRect(0, 0, W, H);
    g.fillStyle = palette.ink;
    if (dive < 1)
      for (const point of globe) {
        const { x, y, z, f, seen } = project(point);
        if (!seen || x < 0 || y < 0 || x > W || y > H) continue;
        const size = Math.min((W < 520 ? 1.1 : 1.5) * f ** 1.5, 9);
        g.globalAlpha = clamp(0.1 + 0.14 * (z + 1) + dive * 0.4) * (1 - dive) ** 0.5;
        if (size < 2.5) g.fillRect(x - size / 2, y - size / 2, size, size);
        else {
          g.beginPath();
          g.arc(x, y, size / 2, 0, 7);
          g.fill();
        }
      }
    if (dive > 0.05) {
      // Túnel: estelas que se alargan con la velocidad
      const long = clamp(Math.abs(speed) * 0.05, 0.004, 0.16) * Math.sign(speed || 1);
      const reach = Math.max(W, H) * 0.42;
      g.lineCap = "round";
      for (const t of tunnel) {
        const z = (((t.z - trip * 0.42 - time * 0.012) % 1) + 1) % 1;
        const [a, b] = [0.3 / (z + 0.06), 0.3 / (Math.max(z + long, 0) + 0.06)];
        const [x, y] = [cx + t.x * reach * a, cy + t.y * reach * a];
        if (x < 0 || y < 0 || x > W || y > H) continue;
        if (W >= 1100 && x < W * 0.24 && y > H * 0.62) continue; // zona del índice
        g.globalAlpha = dive * (1 - z) * 0.75;
        g.strokeStyle = colors[t.color];
        g.lineWidth = clamp(a * 0.9, 0.7, 4);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(cx + t.x * reach * b, cy + t.y * reach * b + 0.1);
        g.stroke();
      }
    }

    flows.forEach((flow, f) => {
      if (dive > 0.6) return;
      const lit = hover !== null && flow.items.includes(hover);
      g.strokeStyle = g.fillStyle = palette[flow.color];
      for (let i = 0; i < flow.items.length - 1; i++) {
        const a = byName.get(flow.items[i])!;
        const b = byName.get(flow.items[i + 1])!;
        if (!a.seen || !b.seen) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        // La línea se corta antes de tocar los logos
        const ga = a.s * SIZE * 0.6, gb = b.s * SIZE * 0.6;
        if (d < ga + gb) continue;
        const at = (q: number): [number, number] => {
          const m = (ga + (d - ga - gb) * q) / d;
          return [a.x + dx * m, a.y + dy * m];
        };
        const alpha = Math.min(a.o, b.o) * (1 - dive / 0.6) * (lit ? 0.95 : hover ? 0.15 : 0.25 + (a.z + b.z + 2) * 0.16);
        g.globalAlpha = alpha;
        g.lineWidth = lit ? 2.2 : 1.5;
        g.beginPath();
        g.moveTo(...at(0));
        g.lineTo(...at(1));
        g.stroke();
        const q = ((time * 1.3 + f * 1.7) % (flow.items.length + 0.6)) - i;
        if (still || q < 0 || q > 1) continue;
        g.globalAlpha = Math.min(1, alpha * 1.6);
        g.beginPath();
        g.arc(...at(q), 3.4, 0, 7);
        g.fill();
      }
    });
    g.globalAlpha = 1;
    if (still) return;

    intro.style.opacity = clamp(1 - trip * 3.2).toFixed(3);
    intro.style.transform = `translate3d(${-trip * 160}px, 0, 0)`;
    index.style.opacity = clamp(trip * 4 - 2.2).toFixed(3);
    index.classList.toggle("ready", trip > 0.6);
    const current = Math.round(trip) - 1;
    marks.forEach((m, i) => m.toggleAttribute("aria-current", i === current));
    stops.forEach((stop, i) => {
      const u = trip - i - 1;
      const away = Math.max(0, Math.abs(u) - HOLD) / (1 - HOLD);
      const last = i === stops.length - 1 && u > 0;
      const near = !last && away < 0.72;
      stop.classList.toggle("near", near || last);
      const opacity = last ? 1 : clamp(u < 0 ? 1.25 - away * 1.7 : 1 - away * 2.6);
      stop.style.opacity = opacity.toFixed(3);
      if (!near && !last) return;
      // Llega desde el fondo y sale pasando junto a la cámara
      const scale = u < 0 ? 1 / (1 + away * 4.5) : 1 / (1 - Math.min(away, 0.7) * 1.3);
      stop.style.transform = `translate3d(${-look.x * 14}px, ${-look.y * 10}px, 0) scale(${(scale + u * 0.06).toFixed(4)})`;
      const side = u < 0 ? -1 : 1;
      stop.style.setProperty("--ry", `${(turnX + look.x * 26 + Math.sin(time * 0.9) * 16 + side * away * 190).toFixed(2)}deg`);
      stop.style.setProperty("--rx", `${(turnY - look.y * 18 + Math.sin(time * 0.7) * 6).toFixed(2)}deg`);
    });
  }

  function loop(now: number) {
    raf = 0;
    step(Math.min((now - last) / 1000, 0.05));
    last = now;
    render(now);
    if (!still && visible) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  stage.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("a") || e.button) return;
    drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    spinX = spinY = 0;
    stage.classList.add("dragging");
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") Object.assign(mouse, { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 });
    if (!drag) return;
    const dt = Math.max(8, e.timeStamp - drag.at) / 1000;
    const dx = (e.clientX - drag.x) / R;
    const dy = (drag.y - e.clientY) / R;
    yaw += dx;
    pitch = clamp(pitch + dy, -1.3, 1.3);
    turnX += dx * 150;
    turnY += dy * 150;
    spinX = clamp(dx / dt, -8, 8);
    spinY = clamp(dy / dt, -5, 5);
    drag = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    wake();
  });
  const drop = (e: PointerEvent) => {
    if (drag && e.timeStamp - drag.at > 90) spinX = spinY = 0;
    drag = null;
    stage.classList.remove("dragging");
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);

  const point = (name: string | null) => {
    hover = name;
    bodies.forEach((b) => b.el.classList.toggle("hot", b.name === name));
    wake();
  };
  for (const b of bodies) {
    b.el.addEventListener("pointerenter", () => !drag && trip < 0.2 && point(b.name));
    b.el.addEventListener("pointerleave", () => hover === b.name && point(null));
  }

  paint();
  measure();
  trip = target();
  wake();
  new ResizeObserver(() => { measure(); wake(); }).observe(canvas);
  new MutationObserver(() => { paint(); render(performance.now()); }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); wake(); } }).observe(stage);
}
