import { scene, express, feedback, smile } from "../src/index.ts";
const $ = (s) => document.querySelector(s);
const families = [
  ["Aa", "Typography", "happy excited calm sad surprised shy", "express"],
  ["✹", "Celebrations", "confetti fireworks stars", "scene"],
  ["☻", "Characters", "sunny sprout bear", "companion"],
  ["◌", "Sensory", "bubbles trail breathe", "scene"],
  [
    "ϟ",
    "Microinteractions",
    "press achievement onboard loading success",
    "feedback",
  ],
  [":)", "Smile", "", "smile"],
  [">_", "Terminal", "smile encourage celebrate milestone", ""],
];
const stage = $("#stage"),
  sample = $("#sample"),
  effect = $("select"),
  range = $("[type=range]"),
  words = $("#words"),
  motion = $("#motion"),
  media = matchMedia("(prefers-reduced-motion: reduce)");
let mode = 0,
  stop,
  serial = 0,
  enabled = true,
  heroStop;
const quiet = () => media.matches || !enabled;
function choose(i) {
  mode = i;
  const [, name, list] = families[i];
  Array.from($("#tabs").children).forEach(
    (b, n) => (b.ariaPressed = String(i === n)),
  );
  $("#family").textContent = name;
  effect.replaceChildren(
    ...list
      .split(" ")
      .map((v) => new Option(v[0]?.toUpperCase() + v.slice(1), v)),
  );
  $("#message").hidden = ![0, 5, 6].includes(i);
  $("#preset").hidden = i === 5;
  $("#intensity").hidden = i >= 5;
  stage.dataset.mode = i;
  sample.tabIndex = i === 4 ? 0 : -1;
  sample.role = i === 4 ? "button" : null;
  run();
}
async function run() {
  const id = ++serial;
  stop?.();
  const fn = families[mode][3],
    kind = effect.value,
    value = words.value;
  const opts = { intensity: Number(range.value), reducedMotion: quiet() };
  motion.ariaPressed = String(!quiet());
  motion.disabled = media.matches;
  motion.textContent = quiet() ? "Motion off" : "Motion on";
  $("output").value = range.value + "×";
  sample.textContent = [
    value,
    "Hooray!",
    "",
    "",
    kind === "loading"
      ? "Loading…"
      : kind === "achievement"
        ? "★ Unlocked"
        : kind === "success"
          ? "Saved ✓"
          : "Click me",
    smile(value),
    "",
  ][mode];
  sample.className = mode === 4 ? "primary" : "";
  $("#hint").textContent =
    {
      trail: "Move your pointer",
      bubbles: "Tap a bubble",
      breathe: "Breathe in and out",
      sunny: "Move or tap to play",
      bear: "Move or tap to play",
      sprout: "Move or tap to play",
    }[kind] || "";
  if (quiet() && mode < 5)
    $("#hint").textContent = "Motion off · static preview";
  const target = ["text", "host", "host", "host", "button"][mode];
  let code = `import { ${fn} } from 'baseem${mode === 2 ? "/three" : ""}'\n\n`;
  if (mode === 6) {
    code =
      "npx baseem@2 " +
      kind +
      (kind === "encourage" ? "" : " '" + value.replaceAll("'", "'\\''") + "'");
    sample.textContent = {
      smile: smile(value || "Hello"),
      encourage: "A small fix still counts.",
      celebrate: "✦  " + (value || "You shipped it!") + "  ✦",
      milestone: "🏆  " + (value || "First commit") + " unlocked!",
    }[kind];
  } else if (mode === 5) code += "smile(" + JSON.stringify(value) + ")";
  else
    code +=
      (mode === 0 ? "text.textContent = " + JSON.stringify(value) + "\n" : "") +
      `const stop = ${fn}(${target}, '${kind}', ${JSON.stringify(opts)})`;
  $("code").textContent = code;
  if (mode === 2) {
    const { companion } = await import("../src/three.ts");
    if (id === serial) stop = companion(stage, kind, opts);
  } else if (mode < 5)
    stop = { express, scene, feedback }[fn](
      target === "host" ? stage : sample,
      kind,
      opts,
    );
}
families.forEach(([icon, name], i) => {
  const b = document.createElement("button");
  b.innerHTML = '<b aria-hidden="true">' + icon + "</b>" + name;
  b.onclick = () => choose(i);
  $("#tabs").append(b);
});
function update() {
  heroStop?.();
  run();
}
motion.onclick = () => {
  enabled = !enabled;
  update();
};
media.onchange = update;
range.oninput = words.oninput = effect.onchange = $("#play").onclick = run;
sample.onkeydown = (e) => {
  if (mode === 4 && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    run();
  }
};
sample.onclick = () => {
  if (mode === 4) run();
};
$(".art").onclick = () => {
  heroStop?.();
  feedback($(".art"), "achievement", { reducedMotion: quiet() });
  heroStop = scene($(".art"), "confetti", { reducedMotion: quiet() });
};
for (const id of ["#install", "#copy"]) {
  const btn = $(id),
    original = btn.innerHTML;
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        id === "#install" ? "npm i baseem@2" : $("code").textContent.trim(),
      );
      btn.textContent = "Copied!";
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(id === "#copy" ? $("code") : btn);
    }
    setTimeout(() => (btn.innerHTML = original), 1500);
  };
}
choose(0);
