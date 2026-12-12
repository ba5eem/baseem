# Baseem 2.0 · The happiness engine

[Interactive playground](https://ba5eem.github.io/baseem/)
**2017 — We added a smile. 2026 — We're bringing it to life.**

Expressive type, little celebrations and interactive companions for the browser and terminal. MIT. No tracking, network calls, API keys or runtime dependencies in the core.

## Start here

This is a release candidate. Run `npm ci && npm run build && npm run dev` in this checkout for the interactive cookbook. For local integration, run `npm pack` and install the resulting tarball in your app. After release use `npm install baseem@2`.

```js
const smile = require("baseem");
smile("Hello"); // 'Hello :)'
```

```js
import smile, { express, feedback, scene } from "baseem";

const status = document.querySelector("#status");
const panel = document.querySelector("#panel"); // position: relative, with dimensions
const button = document.querySelector("button");

function saved() {
  status.textContent = smile("Saved");
  const restore = express(status, "happy");
  const finish = feedback(button, "success");
  const clear = scene(panel, "confetti", { colors: ["#f9b500", "#8050ef"] });
  return () => {
    restore();
    finish();
    clear();
  };
}
```

Call saved() after a successful operation. Keep the returned function for teardown. Always convey the outcome in text, e.g. with a persistent role="status" region.

## Recipes

All visual calls take an HTML element, a preset and optional settings, and return an idempotent stop function. Import only what you use. Core browser APIs target modern browsers with Web Animations, ResizeObserver and Intl.Segmenter. Invoke after mount. Imports and smile are safe on the server.

| API                                       | Presets                                       | Lifecycle                                                                                                         |
| ----------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| express(text, mood)                       | happy, excited, calm, sad, surprised, shy     | Two waves then restores the nodes. Use a dedicated plain-text label up to 200 graphemes. Longer text stays still. |
| feedback(button, gesture)                 | press, achievement, onboard, loading, success | Stop loading on completion. Other gestures finish automatically.                                                  |
| scene(host, kind)                         | confetti, stars, fireworks                    | Self-clearing Canvas bursts.                                                                                      |
| scene(host, kind)                         | bubbles, trail, breathe                       | Tap to pop, draw with a pointer, or follow the breathing rhythm. Stop on unmount.                                 |
| companion(host, friend) from baseem/three | sunny, sprout, bear                           | Pointer gaze and tap to jump. Stop to release GPU resources.                                                      |

Use a positioned host with explicit height for scenes and companions. Pass `{intensity: 1}` (0.1–2) to adjust movement, density or timing. Scenes also accept CSS colors as an array and a random function returning values in [0,1) for repeatable experiments. Canvas scenes cap at 320 particles and 2× pixel density. Set `reducedMotion: true` to suppress motion. The system preference always wins at invocation. Stop and recreate running effects when preferences change. The playground does this automatically.

### Optional WebGL

Install `three` (tested on 0.180). The separate entry lets bundlers defer the renderer. Without WebGL2 a static emoji appears.

```js
const { companion } = await import("baseem/three");
const dispose = companion(host, "sprout");
// dispose() when leaving the view
```

### React

```jsx
import { useEffect, useRef } from "react";
import { scene } from "baseem";

export function Bubbles() {
  const host = useRef(null);
  useEffect(() => scene(host.current, "bubbles"), []);
  return <div ref={host} style={{ position: "relative", height: 320 }} />;
}
```

### Vue

```vue
<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { scene } from "baseem";
const host = ref(null);
let stop;
onMounted(() => {
  stop = scene(host.value, "breathe");
});
onUnmounted(() => stop?.());
</script>
<template>
  <div ref="host" style="position:relative;height:320px"></div>
</template>
```

### Terminal

Use Node 22+ for the CLI. In a project with Baseem installed:

```sh
npx baseem smile "Hello"
npx baseem encourage
npx baseem celebrate "Tests passed"
npx baseem milestone "First pull request"
```

Set BASEEM_REDUCED_MOTION=1 or NO_COLOR=1 to skip the terminal animation. Piped output is always plain.

## Contributing

Develop with Node 24 and npm. Run `npm ci`, then `npx playwright install --with-deps chromium` if system Chromium is unavailable. Run `npm run check` for strict compilation, legacy and API tests, static build, isolated package installation, declaration checks and Chromium interactions. The build writes dist/ and site/build/. CI archives the package and static site for review. No automatic npm publication.

## The original smile

On [October 11, 2017](https://github.com/ba5eem/baseem/tree/v0.1.1), the entire function appended a space and two punctuation marks. [Read the original README](https://github.com/ba5eem/baseem/blob/v0.1.1/readme.md). The published package name was baseem. The original CommonJS call, coercion behavior and four tests remain. See the [roadmap](https://github.com/ba5eem/baseem/milestones) for 2.0.

GitHub Pages serves master from the repository root. After showcase or library changes, run `bash tests/pages.sh` and commit index.html and assets/ with the sources.
