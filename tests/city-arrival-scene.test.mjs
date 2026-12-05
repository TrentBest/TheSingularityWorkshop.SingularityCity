import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../assets/css/city.css", import.meta.url), "utf8");
const genesis = await readFile(new URL("../assets/js/city-genesis.mjs", import.meta.url), "utf8");

test("City opens with a silent Genesis time-lapse before visitor controls", () => {
  assert.match(html, /class="genesis-arrival"/);
  assert.match(html, /id="genesis-world"/);
  assert.match(html, /assets\/js\/city-genesis\.mjs/);
  assert.match(html, /id="manifestation-choice"/);
  assert.match(genesis, /drawNature/);
  assert.match(genesis, /drawCity/);
});

test("the Genesis entry remains responsive and respects reduced-motion preferences", () => {
  assert.match(css, /\.genesis-arrival/);
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
