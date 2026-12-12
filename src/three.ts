import * as T from "three";
import { quiet, strength, type Options, type Stop } from "./motion";
export type Friend = "sunny" | "sprout" | "bear";
export function companion(
  host: HTMLElement,
  friend: Friend = "sunny",
  options: Options = {},
): Stop {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) {
    const fallback = document.createElement("span");
    fallback.textContent = { sunny: "🌞", bear: "🐻", sprout: "🌱" }[friend];
    fallback.style.fontSize = "5rem";
    host.append(fallback);
    return () => fallback.remove();
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  canvas.setAttribute("aria-label", friend + " companion");
  canvas.setAttribute("role", "img");
  host.append(canvas);
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 50),
    body = new T.Group();
  camera.position.z = 8;
  const light = new T.DirectionalLight(0xfff5db, 2.4);
  light.position.set(-3, 5, 4);
  world.add(light, new T.HemisphereLight(0xffffff, 0xffd3eb, 1.9), body);
  const color = { sunny: 0xffb900, bear: 0xc87549, sprout: 0x81db74 }[friend];
  const ink = 0x271733;
  function part(
    tint: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b = a,
    c = a,
    geometry: T.BufferGeometry = new T.SphereGeometry(1, 32, 24),
  ) {
    const mesh = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color: tint, roughness: 0.48 }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(a, b, c);
    body.add(mesh);
    return mesh;
  }
  part(color, 0, 0, 0, 1, 0.94, 0.93);
  if (friend === "sunny")
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      part(
        0xff8b16,
        Math.sin(a),
        Math.cos(a),
        -0.18,
        0.23,
        0.35,
        0.2,
      ).rotation.z = -a;
    }
  const eyes: T.Mesh[] = [];
  for (const sign of [-1, 1]) {
    if (friend === "bear") {
      part(color, 0.75 * sign, 0.7, 0, 0.32);
      part(0xff9f99, 0.75 * sign, 0.7, 0.16, 0.2);
    }
    if (friend === "sprout")
      part(0x18a754, 0.25 * sign, 1.04, 0, 0.2, 0.43, 0.15).rotation.z =
        -sign * 0.92;
    eyes.push(part(ink, 0.32 * sign, 0.1, 0.87, 0.076, 0.15, 0.065));
    part(0xffffff, 0.32 * sign - 0.02, 0.16, 0.93, 0.023);
    part(0xff757b, 0.53 * sign, -0.14, 0.78, 0.15, 0.085, 0.04);
    part(color, 0.96 * sign, -0.37, 0.1, 0.18, 0.29, 0.22).rotation.z =
      sign * 0.6;
    part(ink, 0.37 * sign, -0.99, 0.22, 0.26, 0.16, 0.34);
  }
  part(
    ink,
    0,
    -0.12,
    0.94,
    1,
    1,
    1,
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(-0.21, 0, 0),
        new T.Vector3(0, -0.14, 0),
        new T.Vector3(0.21, 0, 0),
      ]),
      24,
      0.035,
      10,
      false,
    ),
  );
  let frame = 0,
    x = 0,
    y = 0,
    jump = -10;
  const still = quiet(options),
    k = strength(options);
  function paint() {
    renderer.render(world, camera);
  }
  function resize() {
    const w = host.clientWidth || 1,
      h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.right = 1.85 * Math.max(1, w / h);
    camera.left = -camera.right;
    camera.top = 1.85 * Math.max(1, h / w);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    paint();
  }
  function move(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width - 0.5) * 0.95;
    y = ((e.clientY - r.top) / r.height - 0.5) * 0.78;
  }
  function cheer() {
    jump = performance.now() / 1000;
  }
  function tick(now: number) {
    const t = now / 1000,
      pop = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - jump) * 1.5)));
    body.rotation.y += (x - body.rotation.y) * 0.09;
    body.rotation.x += (y - body.rotation.x) * 0.09;
    body.rotation.z = 0.06 * Math.sin(t * 2) + pop * 0.24;
    body.position.y = 0.06 * Math.sin(t * 3) + pop * 0.23 * k;
    for (const eye of eyes) eye.scale.y = t % 3.4 < 0.12 ? 0.02 : 0.15;
    paint();
    frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  if (!still) {
    host.addEventListener("pointermove", move);
    host.addEventListener("click", cheer);
    frame = requestAnimationFrame(tick);
  }
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener("pointermove", move);
    host.removeEventListener("click", cheer);
    body.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
