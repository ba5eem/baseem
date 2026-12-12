export type Stop = () => void;
export interface Options {
  intensity?: number;
  reducedMotion?: boolean;
}
export function quiet(options: Options) {
  return (
    options.reducedMotion ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
export function strength({ intensity = 1 }: Options) {
  return Number.isFinite(intensity) ? Math.min(2, Math.max(0.1, intensity)) : 1;
}
const poses = {
  happy: ["-0.32em", "-8deg", 1.08, 640],
  excited: ["-0.52em", "14deg", 1.22, 320],
  calm: ["-0.09em", "0deg", 1.03, 1900],
  sad: ["0.24em", "5deg", 0.92, 1300],
  surprised: ["-0.22em", "0deg", 1.42, 490],
  shy: ["0.06em", "-12deg", 0.84, 950],
} as const;
export type Mood = keyof typeof poses;
const active = new WeakMap<HTMLElement, Stop>();
/** Use on a text-only element. Restore the original nodes on stop. */
export function express(
  el: HTMLElement,
  mood: Mood = "happy",
  opts: Options = {},
): Stop {
  active.get(el)?.();
  if (quiet(opts)) return () => {};
  const original = [...el.childNodes],
    text = el.textContent ?? "",
    label = el.getAttribute("aria-label");
  const [y, r, s, d] = poses[mood],
    k = strength(opts);
  const glyphs = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (x) => x.segment,
  );
  if (glyphs.length > 200) return () => {};
  const animations: Animation[] = [];
  const visual = document.createElement("span");
  visual.ariaHidden = "true";
  el.setAttribute("aria-label", label ?? text);
  el.replaceChildren(visual);
  let word = document.createElement("span");
  visual.append(word);
  glyphs.forEach((g, i) => {
    if (/\s/u.test(g)) {
      word = document.createElement("span");
      visual.append(g, word);
      return;
    }
    word.style.whiteSpace = "nowrap";
    const span = document.createElement("span");
    span.textContent = g;
    span.style.display = "inline-block";
    word.append(span);
    animations.push(
      span.animate(
        [
          { transform: "none" },
          {
            transform: `translateY(${parseFloat(y) * k}em) rotate(${parseFloat(r) * k}deg) scale(${1 + (s - 1) * k})`,
            offset: mood === "surprised" ? 0.16 : 0.45,
          },
          { transform: "none" },
        ],
        {
          duration: d,
          delay: i * Math.min(65, 650 / glyphs.length),
          iterations: 2,
          easing: "ease-in-out",
        },
      ),
    );
  });
  const stop = () => {
    if (active.get(el) !== stop) return;
    active.delete(el);
    animations.forEach((a) => a.cancel());
    if (visual.parentElement === el) el.replaceChildren(...original);
    if (label === null) el.removeAttribute("aria-label");
  };
  active.set(el, stop);
  Promise.all(animations.map((a) => a.finished)).then(stop, stop);
  return stop;
}
const gestures = {
  press: ["scale(.86)", "scale(1.08)"],
  achievement: ["rotate(-12deg) scale(1.3)", "rotate(8deg)"],
  onboard: ["translateY(18px)", "translateY(-4px)"],
  loading: ["scale(.93)", "scale(1.04)"],
  success: ["scale(1.18)", "scale(.96)"],
};
export type Gesture = keyof typeof gestures;
export function feedback(
  el: HTMLElement,
  kind: Gesture = "press",
  opts: Options = {},
): Stop {
  if (quiet(opts)) return () => {};
  const loading = kind === "loading";
  const animation = el.animate(
    {
      transform: ["none", ...gestures[kind], "none"],
      opacity: loading ? [1, 0.45, 1] : [1, 1],
    },
    {
      duration: (loading ? 1300 : 490) / strength(opts),
      iterations: loading ? Infinity : 1,
      easing: "ease-in-out",
    },
  );
  return () => animation.cancel();
}
