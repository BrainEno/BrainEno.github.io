/**
 * Grain engine for the "night band" section: a few thousand dots that settle
 * into a figure, burst into TV static while tuning, and settle into the next.
 * The stipple deliberately matches the halftone grain of the hero artwork.
 */

const SIZE = 600;
const INK = "#ffffff";
const LAMP = "#ff0000"; // sampled as "lamp" colour, never painted as red

type Painter = (g: CanvasRenderingContext2D) => void;

function shade(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, a: number, b: number) {
  const gradient = g.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, `rgba(255,255,255,${a})`);
  gradient.addColorStop(1, `rgba(255,255,255,${b})`);
  return gradient;
}

function box(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, color = LAMP) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** 01 · a motion curve: the easing the whole site runs on. */
const curve: Painter = (g) => {
  g.strokeStyle = "rgba(255,255,255,0.2)";
  g.lineWidth = 3;
  for (let i = 0; i <= 4; i += 1) {
    const p = 80 + i * 110;
    g.beginPath();
    g.moveTo(80, p);
    g.lineTo(520, p);
    g.moveTo(p, 80);
    g.lineTo(p, 520);
    g.stroke();
  }
  g.strokeStyle = INK;
  g.lineWidth = 26;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(80, 520);
  g.bezierCurveTo(150, 80, 230, 80, 520, 80);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.75)";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(80, 520);
  g.lineTo(150, 80);
  g.moveTo(520, 80);
  g.lineTo(230, 80);
  g.stroke();
  dot(g, 150, 80, 26);
  dot(g, 230, 80, 26);
  dot(g, 520, 80, 46);
  dot(g, 80, 520, 30, INK);
};

/** 02 · one codebase, three surfaces. */
const devices: Painter = (g) => {
  g.lineWidth = 14;
  g.strokeStyle = INK;
  box(g, 40, 90, 420, 290, 18);
  g.fillStyle = shade(g, 40, 90, 460, 380, 0.42, 0.04);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  g.fillRect(215, 384, 60, 70);
  box(g, 140, 448, 210, 18, 9);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  box(g, 318, 196, 250, 330, 30);
  g.fill();
  g.globalCompositeOperation = "source-over";
  box(g, 334, 212, 218, 300, 24);
  g.fillStyle = shade(g, 334, 212, 552, 512, 0.08, 0.5);
  g.fill();
  g.stroke();
  g.globalCompositeOperation = "destination-out";
  box(g, 82, 272, 150, 290, 34);
  g.fill();
  g.globalCompositeOperation = "source-over";
  box(g, 98, 288, 118, 258, 28);
  g.fillStyle = shade(g, 98, 546, 216, 288, 0.5, 0.06);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  box(g, 133, 302, 48, 12, 6);
  g.fill();
  for (let i = 0; i < 3; i += 1) g.fillRect(364, 252 + i * 34, 150 - i * 34, 12);
  dot(g, 157, 500, 22);
  dot(g, 443, 448, 30);
};

/** 03 · local-first: the data sits here; the network only visits. */
const store: Painter = (g) => {
  g.lineWidth = 10;
  g.strokeStyle = INK;
  for (let i = 2; i >= 0; i -= 1) {
    const y = 210 + i * 98;
    g.fillStyle = shade(g, 170, y, 430, y, 0.75, 0.06);
    g.beginPath();
    g.ellipse(300, y + 66, 130, 42, 0, 0, Math.PI);
    g.lineTo(170, y);
    g.ellipse(300, y, 130, 42, 0, Math.PI, 0, true);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(300, y, 130, 42, 0, 0, Math.PI * 2);
    g.stroke();
  }
  dot(g, 300, 210, 24);
  g.save();
  g.translate(300, 305);
  g.rotate(-0.34);
  g.lineWidth = 5;
  g.setLineDash([22, 14]);
  g.beginPath();
  g.ellipse(0, 0, 262, 108, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  dot(g, 62, 390, 30);
  dot(g, 540, 222, 36);
  dot(g, 416, 92, 22, INK);
};

/** 04 · a design system: type, grid, component. */
const system: Painter = (g) => {
  g.fillStyle = shade(g, 60, 80, 380, 380, 1, 0.45);
  g.font = 'italic 300px "Inria Serif", Georgia, serif';
  g.textBaseline = "alphabetic";
  g.fillText("Aa", 48, 330);
  g.strokeStyle = "rgba(255,255,255,0.8)";
  g.lineWidth = 5;
  for (const y of [120, 332]) {
    g.beginPath();
    g.moveTo(30, y);
    g.lineTo(570, y);
    g.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    const x = 60 + i * 124;
    box(g, x, 390, 106, 106, i === 3 ? 53 : i * 16);
    g.fillStyle = i === 2 ? LAMP : shade(g, x, 390, x + 106, 496, 0.85 - i * 0.2, 0.12);
    g.fill();
  }
  g.fillStyle = INK;
  g.fillRect(60, 530, 478, 14);
  dot(g, 500, 160, 40);
};

export const FIGURES: Painter[] = [curve, devices, store, system];

type Cloud = { xy: Float32Array; lamp: Uint8Array };

/** Deterministic noise so every visit (and resize) draws the same grain. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sample(painter: Painter | null, count: number, seed: number): Cloud {
  const random = seeded(seed);
  const xy = new Float32Array(count * 2);
  const lamp = new Uint8Array(count);
  if (!painter) {
    for (let i = 0; i < count; i += 1) {
      xy[i * 2] = (random() - 0.5) * 1.3;
      xy[i * 2 + 1] = (random() - 0.5) * 1.3;
    }
    return { xy, lamp };
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  painter(g);
  const data = g.getImageData(0, 0, SIZE, SIZE).data;
  let filled = 0;
  let guard = 0;
  while (filled < count && guard < count * 80) {
    guard += 1;
    const x = (random() * SIZE) | 0;
    const y = (random() * SIZE) | 0;
    const at = (y * SIZE + x) * 4;
    if (random() * 255 > data[at + 3]) continue;
    xy[filled * 2] = x / SIZE - 0.5;
    xy[filled * 2 + 1] = y / SIZE - 0.5;
    lamp[filled] = data[at + 1] < 80 ? 1 : 0;
    filled += 1;
  }
  return { xy, lamp };
}

export type StippleHandle = {
  /** Fractional figure index: 1.5 is halfway through tuning from 1 to 2. */
  set: (value: number) => void;
  dispose: () => void;
};

export function mountStipple(
  canvas: HTMLCanvasElement,
  figures: (Painter | null)[],
  { count = 7000, reduced = false, initial = 0 } = {}
): StippleHandle {
  const ctx = canvas.getContext("2d")!;
  const clouds = figures.map((figure, i) => sample(figure, count, 11 + i * 97));
  const random = seeded(5);
  const delay = Float32Array.from({ length: count }, () => random());
  const angle = Float32Array.from({ length: count }, () => random() * Math.PI * 2);
  const radius = Float32Array.from({ length: count }, () => random());
  const pos = new Float32Array(count * 2);
  let width = 0;
  let height = 0;
  let target = initial;
  let value = initial;
  let frame = 0;
  let visible = false;
  let primed = false;
  const pointer = { x: -1e4, y: -1e4 };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    primed = false;
    kick();
  };

  const draw = (now: number) => {
    frame = 0;
    const time = now * 0.001;
    value = reduced ? target : value + (target - value) * 0.09;
    const from = Math.max(0, Math.min(clouds.length - 1, Math.floor(value)));
    const to = Math.min(clouds.length - 1, from + 1);
    const t = Math.min(1, Math.max(0, value - from));
    const a = clouds[from];
    const b = clouds[to];
    const scale = Math.min(width, height) * 0.94;
    const cx = width / 2;
    const cy = height / 2;
    ctx.clearRect(0, 0, width, height);
    const lamps: number[] = [];
    ctx.fillStyle = "rgba(243,238,226,0.82)";
    for (let i = 0; i < count; i += 1) {
      let k = Math.min(1, Math.max(0, (t - delay[i] * 0.34) / 0.66));
      k = k * k * (3 - 2 * k);
      const burst = Math.sin(Math.PI * k) * (0.08 + radius[i] * 0.3);
      const i2 = i * 2;
      let x = cx + (a.xy[i2] + (b.xy[i2] - a.xy[i2]) * k + Math.cos(angle[i]) * burst) * scale;
      let y = cy + (a.xy[i2 + 1] + (b.xy[i2 + 1] - a.xy[i2 + 1]) * k + Math.sin(angle[i]) * burst) * scale;
      if (!reduced) {
        x += Math.sin(time * 1.7 + angle[i] * 9) * 0.7;
        y += Math.cos(time * 1.3 + angle[i] * 7) * 0.7;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 8100 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const push = (1 - d / 90) * 46;
          x += (dx / d) * push;
          y += (dy / d) * push;
        }
      }
      if (primed && !reduced) {
        x = pos[i2] + (x - pos[i2]) * 0.16;
        y = pos[i2 + 1] + (y - pos[i2 + 1]) * 0.16;
      }
      pos[i2] = x;
      pos[i2 + 1] = y;
      if (k < 0.5 ? a.lamp[i] : b.lamp[i]) lamps.push(i2);
      else {
        const s = radius[i] > 0.93 ? 2.2 : 1.25;
        ctx.fillRect(x, y, s, s);
      }
    }
    ctx.fillStyle = "#f5d48a";
    for (const i2 of lamps) ctx.fillRect(pos[i2], pos[i2 + 1], 1.8, 1.8);
    primed = true;
    if (visible && !reduced && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const kick = () => {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  };
  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  };
  const onLeave = () => {
    pointer.x = pointer.y = -1e4;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  const ro = new ResizeObserver(resize);
  io.observe(canvas);
  ro.observe(canvas);
  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", kick);

  return {
    set(next) {
      target = next;
      kick();
    },
    dispose() {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", kick);
    },
  };
}
