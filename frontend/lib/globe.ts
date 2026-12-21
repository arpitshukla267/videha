import { createSea } from "./ocean";
import { continents } from "./continents";

const { sin, cos, PI } = Math;
const BUCKETS = 6;
const FRAME_MS = 31; // 60Hz screen par pakka 30fps
const renderers = new WeakMap<HTMLCanvasElement, (time: number) => void>();

// Phone par canvas chhota banta hai, yaani kam pixels draw hote hain
function setupCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const q = matchMedia("(max-width: 768px)").matches ? 0.6 : 1;
  canvas.width = w * q;
  canvas.height = h * q;
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(q, 0, 0, q, 0, 0);
  return ctx;
}

const newPaths = () => Array.from({ length: BUCKETS }, () => new Path2D());
const bucket = (alpha: number, max: number) =>
  Math.max(0, Math.min(BUCKETS - 1, ((alpha / max) * BUCKETS) | 0));

function waterMotion() {
  const surface = document.querySelector<HTMLCanvasElement>(".surface")!;
  const photo = document.querySelector<HTMLImageElement>(".vessel")!;
  if (!renderers.has(surface))
    try {
      renderers.set(surface, createSea(surface, photo));
    } catch {
      surface.style.opacity = "0";
    }
  const renderWater = renderers.get(surface);
  const ctx = setupCanvas(
    document.querySelector<HTMLCanvasElement>("#ripples")!,
    1600,
    666,
  );

  let seed = 104;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 650 }, () => [
    rand() * 1640 - 20,
    rand() * 599 + 65,
    rand() * 6.28,
    rand() * 0.7 + 0.35,
    rand() * 24 + 5,
  ]);
  const foam = Array.from({ length: 900 }, () => [
    rand(),
    rand(),
    rand(),
    rand() > 0.5 ? 1 : -1,
    rand() * 6.28,
    rand() * 1.7 + 0.6,
  ]);

  // Har line ka alag stroke() mehnga hai, isliye ek jaisi brightness saath me
  const strokeAll = (
    paths: Path2D[],
    max: number,
    color: string,
    width: (i: number) => number,
  ) => {
    ctx.strokeStyle = color;
    paths.forEach((path, i) => {
      ctx.globalAlpha = ((i + 0.5) / BUCKETS) * max;
      ctx.lineWidth = width(i);
      ctx.stroke(path);
    });
  };

  return (time: number) => {
    renderWater?.(time);
    ctx.clearRect(0, 0, 1600, 666);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1600, 666);
    ctx.moveTo(741, 90);
    ctx.lineTo(852, 90);
    ctx.lineTo(902, 425);
    ctx.lineTo(800, 570);
    ctx.lineTo(698, 425);
    ctx.closePath();
    ctx.clip("evenodd");
    ctx.lineCap = "round";

    const wavePaths = newPaths();
    for (const [x, y, f, v, len] of waves) {
      const phase = f + time * v * 1.6,
        scale = y / 610,
        k = sin(phase * 0.67),
        cx = x + sin(phase) * 8,
        cy = y + scale * 8 * k,
        amp = 0.5 + 0.5 * cos(0.036 * x + 0.21 * y + time * 2.6 + f),
        path = wavePaths[bucket((0.04 + 0.155 * scale) * amp * amp, 0.22)];
      path.moveTo(cx, cy);
      path.quadraticCurveTo(
        cx + len * 0.5,
        cy - 2.6 * k,
        cx + len,
        cy + sin(phase + x) * 2.8,
      );
    }
    strokeAll(wavePaths, 0.22, "#e6f9ff", (i) => 0.9 + i * 0.25);

    const foamPaths = newPaths();
    for (const [q, offset, vel, side, f, sz] of foam) {
      const age = (q + time * (0.157 + 0.095 * vel)) % 1,
        loc = age * 1.6,
        spread = offset * offset * (11 + age * 51),
        wobble = sin(loc * 42 + time * 3 + f * 0.38) * 3;
      const x =
        800 +
        side *
          (Math.min(108, loc * 149) +
            loc * 9 +
            spread +
            wobble +
            5 * sin(f + time));
      const y =
        583 -
        344 * age +
        sin(f + time * 1.5) * 7 +
        7 * sin(loc * 36 + time * 3) +
        spread * 0.22;
      const alpha =
        (0.18 + 0.5 * offset) *
        Math.pow(1 - age, 0.73) *
        (0.65 + 0.35 * cos(time * 4 + f));
      const path = foamPaths[bucket(alpha, 0.68)];
      path.moveTo(x, y);
      path.lineTo(x + side * (sz + 1.2), y - 1.7);
    }
    strokeAll(foamPaths, 0.68, "#ecfcff", () => 1.5);
    ctx.restore();
  };
}

// Land ke dots aur grid lines sirf ek baar calculate hote hain
let dots: Float32Array | null = null,
  grid: number[][][] = [],
  angle = 0,
  waveSeconds = 0;

function prepareGlobe() {
  const map = document.createElement("canvas");
  map.width = 720;
  map.height = 360;
  const m = map.getContext("2d", { willReadFrequently: true })!;
  for (const border of continents) {
    m.beginPath();
    for (const pair of border.split(" ")) {
      const [lo, la] = pair.split(",").map(Number);
      m.lineTo((lo + 180) * 2, (90 - la) * 2);
    }
    m.closePath();
    m.fill();
  }
  const pixels = m.getImageData(0, 0, 720, 360).data;
  const rad = PI / 180;
  const sphere = (lo: number, la: number) => [
    cos(la * rad) * sin(lo * rad),
    sin(la * rad),
    cos(la * rad) * cos(lo * rad),
  ];

  const points: number[] = [];
  for (let la = -69; la < 84; la += 1.35) {
    const step = 1.38 / cos(la * rad);
    for (let lo = -180; lo < 180; lo += step) {
      const i = Math.floor(180 - 2 * la) * 720 + Math.floor(lo * 2 + 360);
      if (pixels[4 * i + 3] > 75) points.push(...sphere(lo, la));
    }
  }

  grid = [];
  for (let k = -180; k < 180; k += 20) {
    const line = [];
    for (let i = -90; i <= 90; i += 3) line.push(sphere(k, i));
    grid.push(line);
  }
  for (let k = -60; k < 90; k += 15) {
    const line = [];
    for (let i = -180; i <= 180; i += 3) line.push(sphere(i, k));
    grid.push(line);
  }
  return new Float32Array(points);
}

export function runEarth(stopped: boolean) {
  const can = document.querySelector<HTMLCanvasElement>("#earth");
  const sea = document.querySelector(".voyage");
  if (!can || !sea) return;
  if (!dots) dots = prepareGlobe();
  const points = dots;
  const ctx = setupCanvas(can, 1500, 800),
    paintSea = waterMotion();
  const R = 784;
  let frame = 0,
    last = 0;

  const draw = () => {
    paintSea(waveSeconds);
    const s = sin(angle - 0.91),
      c = cos(angle - 0.91);
    ctx.clearRect(0, 0, 1500, 800);

    ctx.strokeStyle = "#f8fbff59";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(750, 824, R, 0, 2 * PI);
    ctx.stroke();

    ctx.strokeStyle = "#f4fbff4d";
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    for (const line of grid) {
      let prev = false;
      for (const [x, y, z] of line) {
        const depth = z * c - s * x;
        const front = 0.954 * depth + y * 0.3 > 0;
        if (front)
          ctx[prev ? "lineTo" : "moveTo"](
            750 + R * (x * c + s * z),
            824 - R * (y * 0.954 - depth * 0.3),
          );
        prev = front;
      }
    }
    ctx.stroke();

    // arc() ki jagah chhote square: is size par farak bahut kam dikhta hai
    ctx.fillStyle = "#f6fcff9c";
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i],
        y = points[i + 1],
        z = points[i + 2];
      const depth = z * c - s * x;
      const pz = 0.954 * depth + y * 0.3;
      if (pz <= 0) continue;
      const px = 750 + R * (x * c + s * z),
        py = 824 - R * (y * 0.954 - depth * 0.3);
      if (px < 0 || px > 1500 || py > 805) continue;
      const d = 2.6 + 3 * pz;
      ctx.rect(px - d / 2, py - d / 2, d, d);
    }
    ctx.fill();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    const delta = last ? Math.min(80, now - last) : 0;
    last = now;
    angle += delta * 0.00016;
    waveSeconds += delta * 0.001;
    draw();
  };

  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!entry.isIntersecting) return;
    if (stopped) draw();
    else frame = requestAnimationFrame(tick);
  });
  observer.observe(sea);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
