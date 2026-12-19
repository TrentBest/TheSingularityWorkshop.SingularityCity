import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
test("stadium destination consumes the City spatial study and local Bunnies passport", async () => {
  const [page, script, study, passport] = await Promise.all([
    read("stadium.html"), read("assets/js/stadium-explorer.mjs"),
    read("data/venues/singularity-stadium.spatial-study.v1.json"),
    read("assets/js/workshop-passport.js")
  ]);
  const data = JSON.parse(study);
  assert.match(page, /Singularity Arena/);
  assert.match(page, /journeyToggle/);
  assert.match(script, /setEnabled\(false,true\)/);
  assert.match(script, /setEnabled\(true,false\)/);
  assert.match(page, /stadium-explorer\.mjs/);
  assert.match(script, /data\/venues\/singularity-stadium\.spatial-study\.v1\.json/);
  assert.match(script, /hasVisited\("singularity-bunnies"\)/);
  assert.match(script, /bufferSubData/); // the two cameo rabbits have independent, lightweight running motion
  assert.equal(data.rabbitCameo.actorReaction, "none");
  assert.equal(data.rabbitCameo.collision, "none");
  assert.equal(data.rabbitCameo.matchStateMutation, "none");
  assert.match(passport, /singularity\.workshop\.visitor-passport\.v1/);
});
