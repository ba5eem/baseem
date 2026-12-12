#!/usr/bin/env node
import { smile } from "./index";
const [command, ...words] = process.argv.slice(2);
const message = words.join(" ");
const lines = {
  smile: smile(message || "Hello"),
  encourage: [
    "A small fix still counts.",
    "Take a breath. One test at a time.",
    "Progress can look like deleting code.",
  ][Math.floor(Math.random() * 3)],
  celebrate: "✦  " + (message || "You shipped it!") + "  ✦",
  milestone: "🏆  " + (message || "First commit") + " unlocked!",
};
if (command && Object.hasOwn(lines, command)) {
  if (
    process.stdout.isTTY &&
    command === "celebrate" &&
    !process.env.NO_COLOR &&
    !process.env.BASEEM_REDUCED_MOTION
  ) {
    let frame = 0;
    const timer = setInterval(() => {
      process.stdout.write(
        "\r" + ["  ·  ", " ·✧· ", "✧ ✦ ✧", "     "][frame++],
      );
      if (frame === 4) {
        clearInterval(timer);
        console.log("\r" + lines.celebrate);
      }
    }, 110);
  } else console.log(lines[command as keyof typeof lines]);
} else {
  console.log("baseem <smile|encourage|celebrate|milestone> [message]");
  if (command && command !== "--help") process.exitCode = 1;
}
