/** Cuadro para dibujar. Se dibuja solo hasta que alguien lo usa, y vuelve a hacerlo si lo dejan quieto. */
import { read } from "./digits";
import { smooth, templates, type Stroke } from "./strokes";

const DEMO = [3, 7, 2, 8, 5, 0, 4, 6, 9, 1];
const PAUSE = 1600; // si pasa este tiempo, el siguiente trazo empieza otro número
const IDLE = 9000;

type Result = ReturnType<typeof read>;
export function createPad(canvas: HTMLCanvasElement, clear: HTMLButtonElement, still: boolean, onRead: (r: Result | null, mine: boolean, done: boolean) => void) {
  const pen = canvas.getContext("2d")!;
  let strokes: Stroke[] = [];
  let mine = false; // true cuando dibuja el visitante
  let drawing = false, touched = -1e9;
  let turn = 0, began = 0, raf = 0, visible = false;
  let last = "";

  const figure = (digit: number): Stroke[] => templates[digit][0].map((s) => smooth(s, 8).map(([x, y]) => [0.2 + x * 0.6, 0.14 + y * 0.72]));

  function paint() {
    const size = canvas.clientWidth, k = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(size * k)) canvas.width = canvas.height = Math.round(size * k);
    pen.setTransform(k * size, 0, 0, k * size, 0, 0);
    pen.clearRect(0, 0, 1, 1);
    pen.strokeStyle = getComputedStyle(canvas).color;
    pen.lineWidth = 0.062;
    pen.lineCap = pen.lineJoin = "round";
    for (const s of strokes) {
      pen.beginPath();
      s.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
      if (s.length === 1) pen.lineTo(s[0][0] + 1e-4, s[0][1]);
      pen.stroke();
    }
  }
  function update(done = false) {
    paint();
    const all = strokes.flat();
    const span = (q: 0 | 1) => Math.max(...all.map((p) => p[q])) - Math.min(...all.map((p) => p[q]));
    // Un punto o una marca diminuta todavía no es un número
    onRead(all.length > 1 && Math.max(span(0), span(1)) > 0.12 ? read(strokes) : null, mine, done);
  }

  /** Parte del dibujo automático que ya se ve, según el tiempo. */
  function demo(now: number) {
    const t = (now - began) / 1000;
    if (t > 3.6) { turn++; began = now; }
    const full = figure(DEMO[turn % DEMO.length]);
    const total = full.reduce((n, s) => n + s.length, 0);
    let left = t > 3.6 ? 0 : Math.ceil(Math.min(1, Math.max(0, (t - 0.25) / 1.3)) * total);
    const key = `${turn}/${left}`;
    if (key === last) return;
    last = key;
    strokes = [];
    for (const s of full) { if (left <= 0) break; strokes.push(s.slice(0, left)); left -= s.length; }
    update();
  }
  function loop(now: number) {
    raf = 0;
    if (mine && !drawing && now - touched > IDLE) { mine = false; began = now; turn++; }
    if (!mine) demo(now);
    if (visible) raf = requestAnimationFrame(loop);
  }
  const example = () => { strokes = figure(DEMO[0]); update(); };

  const wipe = () => { strokes = []; mine = true; touched = performance.now(); update(); };
  const at = (e: PointerEvent): [number, number] => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    if (!mine || performance.now() - touched > PAUSE) strokes = [];
    mine = drawing = true;
    canvas.setPointerCapture(e.pointerId);
    strokes.push([at(e)]);
    update();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    strokes[strokes.length - 1].push(at(e));
    update();
  });
  const lift = () => {
    if (!drawing) return;
    drawing = false;
    touched = performance.now();
    update(true);
  };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);
  // Con teclado: la tecla de un número lo dibuja
  canvas.addEventListener("keydown", (e) => {
    if (!/^[0-9]$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
    mine = true;
    touched = performance.now();
    strokes = figure(Number(e.key));
    update(true);
  });
  clear.addEventListener("click", wipe);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  new ResizeObserver(paint).observe(canvas);
  if (still) example();
  else
    new IntersectionObserver((all) => { const e = all[all.length - 1];
      visible = e.isIntersecting;
      if (visible && !raf) { if (!mine) began = performance.now(); raf = requestAnimationFrame(loop); }
    }).observe(canvas);
}
