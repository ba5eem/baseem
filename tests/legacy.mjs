import { describe, it } from "node:test";
Object.assign(globalThis, { describe, it });
await import("../test/test.js");
