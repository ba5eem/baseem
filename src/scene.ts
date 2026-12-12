import { quiet, strength, type Options, type Stop } from "./motion";
export type Scene =
  "confetti" | "fireworks" | "stars" | "bubbles" | "trail" | "breathe";
export interface SceneOptions extends Options {
  colors?: readonly string[];
  random?: () => number;
}
export function scene(
  host: HTMLElement,
  kind: Scene = "confetti",
  opts: SceneOptions = {},
): Stop {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  if (!ctx) return () => {};
  c.ariaHidden = "true";
  c.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  host.append(c);
  const random = opts.random ?? Math.random,
    k = strength(opts),
    colors = opts.colors?.length
      ? opts.colors
      : ["#ff526d", "#7354ff", "#ffbf00", "#09b98c", "#3095ff"];
  const bubble = kind === "bubbles",
    trail = kind === "trail",
    fire = kind === "fireworks",
    breath = kind === "breathe",
    still = quiet(opts);
  let w = 0,
    h = 0,
    frame = 0,
    last = performance.now(),
    elapsed = 0,
    bursts = 0;
  function resize() {
    w = host.clientWidth;
    h = host.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    c.width = w * ratio;
    c.height = h * ratio;
    ctx!.scale(ratio, ratio);
  }
  const observer = new ResizeObserver(() => {
    resize();
    if (still) draw(performance.now());
  });
  resize();
  observer.observe(host);
  function particle(x: number, y: number, orb = false) {
    const a = random() * Math.PI * 2,
      v = (80 + random() * 230) * k;
    return {
      x,
      y,
      orb,
      vx: Math.cos(a) * v * (orb ? 0.06 : 1),
      vy: orb
        ? -20 - random() * 28
        : Math.sin(a) * v - (kind === "confetti" ? 270 : 0),
      size: orb ? 13 + random() * 25 : 3 + random() * 5,
      age: 0,
      color: colors[Math.floor(random() * colors.length)],
    };
  }
  let items: ReturnType<typeof particle>[] = [];
  function burst(x: number, y: number, n: number, orb = false) {
    for (let i = 0; i < n; i++) items.push(particle(x, y, orb));
    items = items.slice(-320);
  }
  function interact(e: PointerEvent) {
    const rect = c.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    if (bubble) {
      const p = items.find(
        (p) => p.orb && Math.hypot(x - p.x, y - p.y) < p.size,
      );
      if (p) {
        items.splice(items.indexOf(p), 1);
        burst(x, y, 12);
      } else burst(x, y, 1, true);
    } else burst(x, y, 2);
    if (still) draw(performance.now());
    else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    c.remove();
    host.removeEventListener("pointermove", interact);
    host.removeEventListener("pointerdown", interact);
  }
  if (bubble)
    for (let i = 0; i < 16 * k; i++) burst(random() * w, random() * h, 1, true);
  else if (!breath && !trail && !fire)
    burst(w / 2, h * (kind === "confetti" ? 0.78 : 0.5), 80 * k);
  if (still && !bubble && !breath) {
    stop();
    return stop;
  }
  if (trail) host.addEventListener("pointermove", interact);
  if (bubble && !still) host.addEventListener("pointerdown", interact);
  function draw(now: number) {
    const g = ctx!;
    const dt = still ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    g.clearRect(0, 0, w, h);
    if (fire && bursts < 4 && elapsed >= bursts * 0.45) {
      burst(w * (0.2 + random() * 0.6), h * (0.2 + random() * 0.35), 68 * k);
      bursts++;
    }
    if (breath) {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = colors[i % colors.length];
        g.globalAlpha = 0.24;
        g.beginPath();
        g.arc(
          w / 2,
          h / 2,
          Math.min(w, h) *
            (0.24 + 0.1 * Math.sin(elapsed * 0.78 * k - i * 0.27) + i * 0.016),
          0,
          7,
        );
        g.fill();
      }
    }
    items = items.filter((p) => {
      p.age += dt;
      const life = trail ? 0.55 : kind === "confetti" ? 2.7 : 1.3;
      if (!p.orb && p.age > life) return false;
      if (!p.orb) {
        p.vy += (kind === "confetti" ? 570 : 130) * dt;
        const drag = Math.exp(-dt * (trail ? 6 : 1.1));
        p.vx *= drag;
        p.vy *= drag;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const r = p.size;
      if (p.orb) {
        if (p.y < -r) p.y = h + r;
        if (p.x < 0 || p.x > w) p.vx *= -1;
      }
      g.save();
      g.translate(p.x, p.y);
      g.fillStyle = g.strokeStyle = p.color;
      if (p.orb) {
        g.beginPath();
        g.arc(0, 0, r, 0, 7);
        g.globalAlpha = 0.19;
        g.fill();
        g.globalAlpha = 0.8;
        g.stroke();
        g.beginPath();
        g.arc(0, 0, r * 0.72, 3.6, 4.55);
        g.strokeStyle = "white";
        g.lineWidth = 4;
        g.stroke();
      } else {
        g.globalAlpha = 1 - p.age / life;
        g.rotate(p.age * 6 + r);
        if (kind === "confetti")
          g.fillRect(-r, -r / 2, 2 * r, r * Math.cos(p.age * 9));
        else {
          g.font = r * 3 + "px sans-serif";
          g.fillText(fire ? "•" : "✦", 0, 0);
        }
      }
      g.restore();
      return true;
    });
    if (
      !bubble &&
      !breath &&
      !trail &&
      (still || (!items.length && (!fire || bursts === 4)))
    ) {
      stop();
      return;
    }
    frame = 0;
    if (!still && (!trail || items.length)) frame = requestAnimationFrame(draw);
  }
  draw(last);
  return stop;
}
