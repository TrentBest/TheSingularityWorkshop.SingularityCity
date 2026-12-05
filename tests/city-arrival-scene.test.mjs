import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../assets/css/city.css", import.meta.url), "utf8");
const art = await readFile(new URL("../assets/images/singularity-city-arrival.svg", import.meta.url), "utf8");

test("City opens with a cinematic, clearly identified arrival scene", () => {
  assert.match(html, /class="hero hero-arrival"/);
  assert.match(html, /assets\/images\/singularity-city-arrival\.svg/);
  assert.match(html, /ENTER THE CITY/);
  assert.match(html, /NOT A LIVE SIMULATION CAPTURE/);
  assert.match(art, /Concept panorama/);
});

test("arrival scene remains responsive and respects reduced-motion preferences", () => {
  assert.match(css, /\.hero-arrival/);
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
