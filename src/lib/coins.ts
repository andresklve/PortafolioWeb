/**
 * Escena 3D de Rikuy: monedas iguales ruedan por un arco; las normales siguen y la sospechosa sale en rojo.
 * Todo depende solo del tiempo, así que no guarda estado de cada moneda.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const HALF = 4.3; // media pista
const SPEED = 1.55;
const EVERY = 0.52; // segundos entre monedas
const CYCLE = 9; // una de cada nueve es sospechosa
const R = 0.52;
const COUNT = Math.ceil((2 * HALF + 3) / SPEED / EVERY) + 6;
const LANES = [0, 1, -1, 0, -1, 1];
const LIFT = 0.5; // dónde despega, pasado el arco
const HOLD = 3.5;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const spring = (v: number) => (v <= 0 ? 0 : 1 - Math.exp(-6 * v) * Math.cos(9 * v));

function coinShape() {
  const p = [[0, 0.055], [0.4, 0.055], [0.425, 0.095], [0.49, 0.095], [R, 0.065], [R, -0.065], [0.49, -0.095], [0.425, -0.095], [0.4, -0.055], [0, -0.055]];
  const g = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 56).toNonIndexed();
  g.computeVertexNormals();
  return g.rotateX(Math.PI / 2); // la cara mira a Z
}

/** El "S/" de las dos caras, dibujado como textura. */
function glyphShape() {
  const front = new THREE.PlaneGeometry(0.62, 0.62).translate(0, 0, 0.06);
  const back = new THREE.PlaneGeometry(0.62, 0.62).rotateY(Math.PI).translate(0, 0, -0.06);
  const g = new THREE.BufferGeometry();
  for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2]] as const)
    g.setAttribute(name, new THREE.BufferAttribute(new Float32Array([...front.getAttribute(name).array, ...back.getAttribute(name).array]), size));
  g.setIndex([...front.index!.array, ...[...back.index!.array].map((i) => i + 4)]);
  return g;
}
function glyphTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.font = `600 168px ${getComputedStyle(document.body).fontFamily}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("S/", 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

function archShape() {
  const box = (s: THREE.Shape | THREE.Path, w: number, h: number, y: number, r: number) => {
    s.moveTo(-w + r, y); s.lineTo(w - r, y); s.absarc(w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(w, y + h - r); s.absarc(w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(-w + r, y + h); s.absarc(-w + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-w, y + r); s.absarc(-w + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  };
  const s = new THREE.Shape();
  box(s, 2.1, 2.5, -0.12, 0.5);
  const hole = new THREE.Path();
  box(hole, 1.76, 1.86, 0.02, 0.26);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 20 }).translate(0, 0, -0.25).rotateY(Math.PI / 2);
}

export function createCoins(canvas: HTMLCanvasElement, label: HTMLElement, onAlert: (n: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 80);
  const world = new THREE.Group();
  scene.add(world);

  const sun = new THREE.DirectionalLight("#fff", 2.2);
  sun.position.set(-3, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 22 });
  scene.add(sun);

  const base = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(HALF * 2, 0.5, 4.1, 6, 0.22), base);
  slab.position.y = -0.25;
  slab.receiveShadow = true;
  const arch = new THREE.Mesh(archShape(), new THREE.MeshPhysicalMaterial({ color: "#5a2cf0", roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 }));
  arch.castShadow = arch.receiveShadow = true;
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.86).rotateY(Math.PI / 2).translate(0, 0.95, 0), new THREE.MeshBasicMaterial({ color: "#5b7bff", transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  world.add(slab, arch, beam);

  const coins = new THREE.InstancedMesh(coinShape(), new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0.12, clearcoat: 0.25, clearcoatRoughness: 0.35 }), COUNT);
  const glyphs = new THREE.InstancedMesh(glyphShape(), new THREE.MeshBasicMaterial({ map: glyphTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), COUNT);
  coins.castShadow = coins.receiveShadow = true;
  coins.frustumCulled = glyphs.frustumCulled = false;
  world.add(coins, glyphs);

  const plain = new THREE.Color();
  const good = [new THREE.Color("#6a2cf5"), new THREE.Color("#2f6bff"), new THREE.Color("#4a4cf8")];
  const bad = new THREE.Color("#ea1530");
  const mark = new THREE.Color();
  const white = new THREE.Color("#fff");
  const [m, q, face, pos, size, color, spot] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color(), new THREE.Vector3()];
  const Z = new THREE.Vector3(0, 0, 1);
  const Y = new THREE.Vector3(0, 1, 0);
  const tilt = new THREE.Quaternion();
  const lean = new THREE.Euler();

  function theme() {
    const dark = document.documentElement.dataset.theme === "dark";
    base.color.set(dark ? "#1b1b26" : "#f6f6fb");
    plain.set(dark ? "#8d8fa3" : "#c9cbd8");
    mark.set(dark ? "#1b1b26" : "#5c5e70");
    scene.environmentIntensity = dark ? 0.55 : 0.5;
    sun.intensity = dark ? 1.7 : 2;
  }
  let [W, H] = [1, 1];
  function resize() {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // La pista entera cabe a lo ancho, y la moneda levantada a lo alto
    const t = Math.tan((camera.fov * Math.PI) / 360);
    const far = Math.max(5.15 / (t * camera.aspect), 3.95 / t);
    camera.position.set(0, 0.42, 0.9).normalize().multiplyScalar(far + 1);
    camera.position.y += 1;
    camera.lookAt(0, 1, 0);
    camera.updateProjectionMatrix();
  }

  let alert = -1;
  function draw(time: number, yaw: number, pitch: number) {
    world.rotation.set(pitch, yaw, 0);
    world.updateMatrixWorld();
    face.copy(world.quaternion).invert().multiply(camera.quaternion);
    let shown = -1, strength = 0;
    const newest = Math.floor(time / EVERY);
    for (let i = 0; i < COUNT; i++) {
      const k = newest - i;
      const age = time - k * EVERY;
      const x = -HALF + 0.55 + SPEED * age;
      const odd = ((k % CYCLE) + CYCLE) % CYCLE === 4;
      const lane = odd ? 0 : LANES[((k % 6) + 6) % 6];
      const seen = smooth((x + 0.15) / 0.5);
      let grow = 1;
      pos.set(x, R, lane * 1.08);
      pos.y += 2.6 * (1 - smooth(age / 0.55)) ** 2; // cae al empezar
      grow *= smooth(age / 0.35);
      q.setFromAxisAngle(Z, -(x / R));
      const off = x - (HALF + 0.05);
      if (off > 0) { pos.x += off * 0.35; pos.y += off * 0.5 - off * off * 2.2; grow *= 1 - smooth(off / 0.85); } // y al final salta de la pista
      if (odd && x > LIFT) {
        const up = (x - LIFT) / SPEED;
        const rise = spring(up);
        const leave = smooth((up - HOLD) / 0.4);
        pos.set(LIFT + 1.35 * smooth(up / 0.6), R + 2.75 * rise + Math.sin(up * 2.2) * 0.06, 0.5 * smooth(up / 0.6));
        q.setFromAxisAngle(Z, -(LIFT / R)).slerp(face, smooth(up / 0.55));
        q.multiply(tilt.setFromEuler(lean.set(0.2, -0.32 + Math.sin(up * 1.6) * 0.16, 0))); // de lado: se ve el canto y no refleja la luz de frente
        if (up < 1.1) q.multiply(tilt.setFromAxisAngle(Y, (1 - smooth(up / 1.1)) * Math.PI * 2));
        grow = (1 + 0.75 * smooth(up / 0.5)) * (1 - leave);
        if (leave < 1) { shown = Math.floor(k / CYCLE); strength = smooth((up - 0.35) / 0.3) * (1 - smooth((up - HOLD + 0.15) / 0.3)); spot.copy(pos); }
      }
      size.setScalar(Math.max(grow, 0.0001));
      m.compose(pos, q, size);
      coins.setMatrixAt(i, m);
      glyphs.setMatrixAt(i, m);
      coins.setColorAt(i, color.copy(plain).lerp(odd ? bad : good[((k % 3) + 3) % 3], seen));
      glyphs.setColorAt(i, color.copy(mark).lerp(white, seen));
    }
    for (const mesh of [coins, glyphs]) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor!.needsUpdate = true; }
    beam.material.opacity = 0.2 + 0.06 * Math.sin(time * 3) + 0.2 * strength;
    if (shown !== alert && shown >= 0) onAlert((alert = shown));
    // El texto va junto a la moneda, sin salirse del dibujo
    spot.applyMatrix4(world.matrixWorld).project(camera);
    const half = label.offsetWidth / 2;
    const left = Math.min(W - half, Math.max(half, ((spot.x + 1) / 2) * W));
    label.style.opacity = strength.toFixed(2);
    if (shown >= 0) label.style.transform = `translate(${left.toFixed(1)}px, ${(((1 - spot.y) / 2) * H - H * 0.135).toFixed(1)}px) translate(-50%, -100%)`;
    renderer.render(scene, camera);
  }
  theme();
  resize();
  return { draw, resize, theme };
}
