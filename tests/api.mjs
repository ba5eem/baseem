import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import smile, * as api from "baseem";
const cjs = createRequire(import.meta.url)("baseem");
for (const value of ["", "Hi", "😀", null, 123, undefined, {}, ["a"]])
  test("legacy " + String(value), () => {
    for (const fn of [smile, cjs, cjs.smile, api.smile])
      assert.equal(fn(value), value + " :)");
  });
test("exports", () => {
  for (const key of ["express", "scene", "feedback", "smile"])
    assert.equal(typeof api[key], typeof cjs[key]);
  assert.throws(() => smile(Symbol()), TypeError);
});
for (const cmd of ["smile", "celebrate", "encourage", "milestone"])
  test(cmd, () => {
    const output = execFileSync(
      process.execPath,
      ["dist/cli.js", cmd, "Ship"],
      { encoding: "utf8" },
    );
    assert.ok(output.trim());
    assert.doesNotMatch(output, /\x1b|\r/);
    if (cmd !== "encourage") assert.match(output, /Ship/);
  });
