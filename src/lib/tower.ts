/**
 * La torre del stack: cada categoría es un bloque 3D con sus logos en las cuatro caras.
 * El giro empieza arriba y baja piso por piso, porque cada bloque sigue al de encima.
 */
import { clamp, smooth } from "./math";

const QUARTER = Math.PI / 2;
const REST = -0.62; // en reposo se ven dos caras
const TILT = 0.3; // la torre se mira un poco desde arriba
const STEP = 0.75; // pantallas de scroll por categoría

export function createTower(root: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const scene = $("[data-scene]");
  const tower = $("[data-tower]");
  const intro = $("[data-intro]");
  const index = $("[data-index]");
  const blocks = [...root.querySelectorAll<HTMLElement>("[data-block]")];
  const faces = blocks.map((b) => [...b.querySelectorAll<HTMLElement>("[data-face]")]);
  const stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
  const links = [...index.querySelectorAll("a")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = blocks.length;

  const yaw = blocks.map(() => REST);
  let goal = REST; // hacia dónde gira el bloque de arriba
  let turns = 0; // cuartos de vuelta automáticos
  let hand = 0; // giro hecho arrastrando
  let spin = 0;
  let high = 57, wide = 320, beside = true;
  let at = 0; // 0 = torre entera; 1 a N = categoría
  let born = 0, last = 0, wait = 0, raf = 0, visible = false;
  let drag: { x: number; from: number; moved: number; at: number } | null = null;

  function measure() {
    const [w, h] = [scene.clientWidth, scene.clientHeight];
    beside = innerWidth >= 560 && innerWidth > innerHeight;
    high = Math.min(66, (h * 0.7) / N);
    wide = Math.min(high * (beside ? 5.4 : 6.2), w * (beside ? 0.66 : 0.6));
    tower.style.setProperty("--w", `${wide.toFixed(1)}px`);
    tower.style.setProperty("--h", `${(high - 3).toFixed(1)}px`);
  }
  const progress = () => (still ? 0 : clamp(-root.getBoundingClientRect().top / (innerHeight * STEP), 0, N));

  function draw(now: number, dt: number) {
    const p = progress();
    at += (p - at) * (still ? 1 : 1 - Math.exp(-9 * dt));
    const inside = smooth(at / 0.8);
    const near = blocks.map((_, i) => smooth(1.25 - Math.abs(at - i - 1) * 1.55));
    // Los bloques se separan alrededor del que se está mirando
    const gap = high * (beside ? 0.95 : 0.6);
    const tops: number[] = [];
    let y = 0;
    near.forEach((n) => { y += n * gap; tops.push(y); y += high + n * gap; });
    const whole = -y / 2;
    let focus = 0, sum = 0;
    near.forEach((n, i) => { focus += n * (tops[i] + high / 2); sum += n; });
    const shift = sum > 0.01 ? whole + (-focus / sum - whole) * 0.62 * inside : whole;
    tower.style.transform = `scale(${(1 + 0.12 * inside).toFixed(3)}) rotateX(${-TILT}rad)`;

    const age = (now - born) / 1000;
    blocks.forEach((block, i) => {
      // Al entrar, caen de abajo hacia arriba y encajan
      const fall = still ? 1 : clamp((age - (N - 1 - i) * 0.09) / 0.7);
      const drop = (1 - fall) ** 3 * -innerHeight * 0.9;
      const n = near[i];
      const turn = yaw[i] - (REST + 0.14) * n; // el elegido queda casi de frente
      const size = 1 + (beside ? 0.3 : 0.26) * n;
      block.style.transform = `translate3d(0, ${(tops[i] + high / 2 + shift + drop).toFixed(1)}px, ${(n * 60).toFixed(1)}px) rotateY(${turn.toFixed(4)}rad) scale(${size.toFixed(3)})`;
      block.style.opacity = fall > 0 ? "1" : "0";
      faces[i].forEach((face, k) => {
        const angle = turn + k * QUARTER;
        const shade = 0.34 * (1 - Math.max(0, Math.cos(angle + 0.45)));
        face.style.setProperty("--shade", shade.toFixed(3));
      });
      block.style.setProperty("--dim", (inside * (1 - n) * 0.72).toFixed(3));
    });

    const current = Math.round(at);
    const out = clamp(1 - at * 2.4);
    intro.style.opacity = still ? "" : out.toFixed(3);
    intro.style.transform = still ? "" : `translateY(${(-(1 - out) * 40).toFixed(1)}px)`;
    if (still) return;
    stops.forEach((s, i) => {
      const d = at - i - 1;
      const o = clamp(1.6 - Math.abs(d) * 3.4);
      s.style.opacity = o.toFixed(3);
      s.style.visibility = o > 0 ? "visible" : "hidden";
      s.style.transform = `translateY(${(-d * 70).toFixed(1)}px)`;
    });
    index.classList.toggle("ready", at > 0.5);
    links.forEach((a, i) => (i === current - 1 ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }

  function loop(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) {
      hand += spin * dt;
      spin *= Math.exp(-3 * dt);
      // Al soltar, encaja en la cara más cercana
      if (Math.abs(spin) < 1.2) hand += (Math.round(hand / QUARTER) * QUARTER - hand) * (1 - Math.exp(-5 * dt));
      if (!still && at < 0.4) {
        wait += dt;
        if (wait > 3.4) { wait = 0; turns++; }
      }
    }
    goal = REST + hand + (turns + Math.round(at)) * QUARTER;
    yaw.forEach((v, i) => {
      const target = i ? yaw[i - 1] : goal;
      yaw[i] = v + (target - v) * (still ? 1 : 1 - Math.exp(-(i ? 15 : 7) * dt));
    });
    draw(now, dt);
    if (visible && (!still || drag)) wake();
  }
  function wake() { raf ||= requestAnimationFrame(loop); }

  scene.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    drag = { x: e.clientX, from: e.clientX, moved: 0, at: e.timeStamp };
    spin = 0;
    scene.setPointerCapture(e.pointerId);
    scene.classList.add("dragging");
    wake();
  });
  scene.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const turn = (e.clientX - drag.x) * 0.0095;
    hand += turn;
    spin = clamp(turn / (Math.max(8, e.timeStamp - drag.at) / 1000), -9, 9);
    drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.from));
    drag.x = e.clientX;
    drag.at = e.timeStamp;
    wake();
  });
  const drop = (e: PointerEvent) => {
    if (!drag) return;
    if (e.timeStamp - drag.at > 90 || still) spin = 0;
    // Un toque sin arrastrar lleva a ese piso
    if (drag.moved < 6 && e.type === "pointerup" && !still) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.closest<HTMLElement>("[data-block]")).find(Boolean);
      if (hit) location.hash = links[blocks.indexOf(hit)].hash;
    }
    drag = null;
    wait = 0;
    scene.classList.remove("dragging");
    wake();
  };
  scene.addEventListener("pointerup", drop);
  scene.addEventListener("pointercancel", drop);
  scene.addEventListener("keydown", (e) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!way) return;
    e.preventDefault();
    hand = Math.round(hand / QUARTER + way) * QUARTER;
    wait = 0;
    wake();
  });
  new ResizeObserver(() => { measure(); wake(); }).observe(scene);
  new IntersectionObserver((all) => {
    visible = all[all.length - 1].isIntersecting;
    if (!visible) return;
    last = performance.now();
    born ||= last;
    wake();
  }).observe(scene);
  measure();
}
