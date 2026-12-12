import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createServer } from "vite";
const server = await createServer({
  root: "site",
  server: { port: 5181, host: "127.0.0.1" },
});
await server.listen();
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("#tabs button");
  await page.evaluate(() => document.fonts.ready);
  await page.click(".art");
  await page.waitForSelector(".art canvas");
  await page.waitForSelector(".art canvas", {
    state: "detached",
    timeout: 8000,
  });
  await page.click("#install");
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "npm i baseem@2",
  );
  await page.evaluate(async (root) => {
    const { scene, express, feedback } = await import(
      "/@fs/" + root + "/src/index.ts"
    );
    const host = document.createElement("div");
    document.body.append(host);
    host.style.cssText = "position:relative;width:300px;height:200px";
    host.textContent = "original";
    const child = host.firstChild;
    const restore = express(host, "calm");
    restore();
    restore();
    if (host.firstChild !== child) throw Error("Text not restored");
    const cancel = feedback(host, "loading");
    cancel();
    if (host.getAnimations().length) throw Error("Animation leak");
    for (const preset of [
      "confetti",
      "stars",
      "fireworks",
      "bubbles",
      "trail",
      "breathe",
    ]) {
      const stop = scene(host, preset, { random: () => 0.5 });
      host.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: host.getBoundingClientRect().left + 100,
          clientY: host.getBoundingClientRect().top + 100,
        }),
      );
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      const c = host.querySelector("canvas");
      if (
        !c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.some(Boolean)
      )
        throw Error("Blank " + preset);
      stop();
      stop();
      if (host.querySelector("canvas")) throw Error("Canvas leak");
    }
    host.remove();
  }, process.cwd());
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 850 });
    const tabs = page.locator("#tabs button");
    for (let i = 0; i < 7; i++) {
      await tabs.nth(i).click();
      for (const value of await page
        .locator("option")
        .evaluateAll((opts) => opts.map((o) => o.value))) {
        if (value) await page.selectOption("select", value);
        await page.click("#play");
        if (i === 2)
          await page.waitForSelector("#stage canvas", { timeout: 8000 });
        if (i === 1 || i === 3)
          assert.equal(await page.locator("#stage canvas").count(), 1);
        if (i === 0)
          assert.ok(
            await page
              .locator("#sample")
              .evaluate((el) => el.getAnimations({ subtree: true }).length),
          );
        if (i === 5) assert.match(await page.innerText("#sample"), / :\)$/);
        if (value === "bubbles" || i === 2) await page.click("#stage");
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          value,
        );
        await page.click("#copy");
        assert.equal(
          (await page.evaluate(() => navigator.clipboard.readText())).trim(),
          (await page.innerText("code")).trim(),
        );
        console.log(width, value || "smile");
      }
    }
    await tabs.first().click();
    await page.fill("#words", "👩‍💻");
    assert.equal(await page.locator("#sample span span span").count(), 1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector("#motion:disabled");
    assert.equal(
      await page
        .locator("#sample")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForSelector("#motion:enabled");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
