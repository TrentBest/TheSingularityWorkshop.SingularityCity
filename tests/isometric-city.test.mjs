import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../isometric.html", import.meta.url), "utf8");
const source = await readFile(new URL("../assets/js/isometric-city.mjs", import.meta.url), "utf8");
const workflow = await readFile(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");

test("the isometric manifestation is keyboard reachable and names its movement controls", () => {
  assert.match(html, /id="iso-world" tabindex="0"/);
  assert.match(html, /WASD or arrow keys/);
  assert.match(source, /canvas\.addEventListener\("keydown"/);
  assert.match(source, /ArrowUp/);
  assert.match(source, /ArrowDown/);
  assert.match(source, /ArrowLeft/);
  assert.match(source, /ArrowRight/);
});

test("the isometric view respects reduced motion and renders only when invalidated or moving", () => {
  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /function invalidate\(\)/);
  assert.match(source, /if\(!reduceMotion&&\(Math\.abs\(target\.x-player\.x\)/);\n  assert.match(source, /requestAnimationFrame\(draw\)/);
});

test("the isometric view resolves district catalog models and preserves shared identity", () => {\n  assert.match(source, /get\("district"\)/);\n  assert.match(source, /data\\/districts\\/catalog\\.json/);\n  assert.match(source, /record\\.modelPath/);\n  assert.match(source, /coordinateSpace\\.width\\/2/);\n  assert.match(source, /coordinateSpace\\.height\\/2/);\n});\n\ntest("Pages artifact includes the isometric entrance and its runtime module", () => {
  assert.match(workflow, /test -s isometric\.html/);
  assert.match(workflow, /test -s _site\/isometric\.html/);
  assert.match(workflow, /cp index\.html street\.html isometric\.html/);
  assert.match(workflow, /node tests\/isometric-city\.test\.mjs/);
});
