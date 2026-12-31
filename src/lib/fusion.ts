/** Los logos giran en un anillo, caen al centro uno tras otro y se funden en el sistema de AMSO. */
import { clamp, smooth, spring } from "./math";

export const ring = ["excel", "rust", "pdf", "react", "receipt", "typescript", "postgresql", "nextjs", "docker", "tailwind", "digitalocean"];
export const MID = 160;
const N = ring.length, RADIUS = 122, TAU = Math.PI * 2;
export const place = (i: number) => {
  const a = (i / N) * TAU - Math.PI / 2;
  return { x: +(MID + Math.cos(a) * RADIUS).toFixed(2), y: +(MID + Math.sin(a) * RADIUS).toFixed(2) };
};

// Segundos: empiezan a caer, tarda cada uno, sale AMSO, se separan, vuelve a empezar
const PULL = 1.4, GAP = 0.2, FALL = 1.15;
const BORN = PULL + GAP * (N - 1) + FALL - 0.1;
const SPLIT = BORN + 3.4, LOOP = SPLIT + 1.7;

export function createFusion(root: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // queda el anillo con AMSO al centro
  const svg = root.querySelector("svg")!;
  const core = root.querySelector("[data-core]")!;
  const system = root.querySelector<SVGGElement>("[data-system]")!;
  const drops = [...root.querySelectorAll("[data-drop]")];
  const logos = [...root.querySelectorAll<SVGGElement>("[data-logo]")];
  let time = 0, clock = 0, last = 0, raf = 0, visible = false;

  function draw() {
    const out = time - SPLIT;
    let mass = 0; // cuánto se ha juntado en el centro
    let bump = 0; // rebote al recibir cada gota
    for (let i = 0; i < N; i++) {
      const since = time - PULL - i * GAP;
      const fall = clamp(since / FALL);
      const back = spring((out - i * 0.025) / 1.1, 11);
      const k = out > 0 ? 1 - back : fall * fall * (1.9 * fall - 0.9); // se aleja un poco antes de caer
      const angle = (i / N) * TAU - Math.PI / 2 + clock * 0.14 + (out > 0 ? 0 : fall ** 3 * 1.5);
      const reach = RADIUS * (1 - k);
      const x = MID + Math.cos(angle) * reach, y = MID + Math.sin(angle) * reach;
      const near = clamp(1 - reach / 62);
      drops[i].setAttribute("cx", x.toFixed(2));
      drops[i].setAttribute("cy", y.toFixed(2));
      drops[i].setAttribute("r", (27 - 7 * near).toFixed(2));
      logos[i].setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(1 - 0.6 * near).toFixed(3)})`);
      logos[i].style.opacity = (1 - smooth((near - 0.35) / 0.55)).toFixed(3);
      if (out <= 0 && since > FALL) { mass += 1 / N; bump += Math.exp(-7 * (since - FALL)) * Math.sin(16 * (since - FALL)); }
    }
    const shown = out > 0 ? 1 - smooth(out / 0.28) : spring((time - BORN) / 0.9, 11);
    core.setAttribute("r", Math.max(0, out > 0 ? 40 * (1 - smooth(out / 0.5)) : (mass ? 24 + 24 * mass + 4 * bump : 0) - 8 * clamp(shown)).toFixed(2));
    system.setAttribute("transform", `translate(${MID} ${MID}) scale(${Math.max(0.0001, shown * 1.15).toFixed(4)})`);
    system.style.opacity = shown > 0.02 ? "1" : "0";
  }
  function loop(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    time = (time + dt) % LOOP;
    draw();
    if (visible) wake();
  }
  function wake() { raf ||= requestAnimationFrame(loop); }
  // Un clic junta todo o lo separa
  svg.addEventListener("click", () => {
    if (time < PULL) time = PULL;
    else if (time > BORN + 0.6 && time < SPLIT) time = SPLIT;
  });
  new IntersectionObserver((all) => {
    visible = all[all.length - 1].isIntersecting;
    if (visible) { last = performance.now(); wake(); }
  }).observe(svg);
  draw();
}
