"use strict";
// Keep the original entry point callable even on legacy Node runtimes.
function smile(str) {
  return str + " :)";
}
module.exports = smile;
smile.default = smile;
smile.smile = smile;
["express", "scene", "feedback"].forEach(function (name) {
  Object.defineProperty(smile, name, {
    enumerable: true,
    get: function () {
      return require("./dist/index.js")[name];
    },
  });
});
