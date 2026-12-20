import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import test from "node:test";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

function loadPassport(source, localStorage) {
  const window = {};
  runInNewContext(source, { window, localStorage });
  return window.WorkshopPassport;
}

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

test("stadium destination consumes the City spatial study and local Bunnies passport", async () => {
  const [page, script, study, passport] = await Promise.all([
    read("stadium.html"), read("assets/js/stadium-explorer.mjs"),
    read("data/venues/singularity-stadium.spatial-study.v1.json"),
    read("assets/js/workshop-passport.js")
  ]);
  const data = JSON.parse(study);
  assert.match(page, /Singularity Arena/);
  assert.match(page, /journeyToggle/);
  assert.match(script, /setEnabled\\(false,true\\)/);
  assert.match(script, /setEnabled\\(true,false\\)/);
  assert.match(page, /stadium-explorer\\.mjs/);
  assert.match(script, /data\\/venues\\/singularity-stadium\\.spatial-study\\.v1\\.json/);
  assert.match(script, /hasVisited\\("singularity-bunnies"\\)/);
  assert.match(script, /bufferSubData/); // the two cameo rabbits have independent, lightweight running motion
  assert.equal(data.rabbitCameo.actorReaction, "none");
  assert.equal(data.rabbitCameo.collision, "none");
  assert.equal(data.rabbitCameo.matchStateMutation, "none");
  assert.match(passport, /singularity\\.workshop\\.visitor-passport\\.v1/);
});

test("canonical passport records visits and pause-clear-resume is visitor controlled", async () => {
  const source = await read("assets/js/workshop-passport.js");
  const storage = createStorage();
  const passport = loadPassport(source, storage);

  assert.equal(passport.schema, 1);
  assert.equal(passport.hasVisited("singularity-bunnies"), false);
  assert.equal(passport.recordVisit("singularity-bunnies"), true);
  assert.equal(passport.hasVisited("singularity-bunnies"), true);
  assert.equal(passport.getSnapshot().visits["singularity-bunnies"].visitCount, 1);

  assert.equal(passport.setEnabled(false, true), true);
  assert.equal(passport.hasVisited("singularity-bunnies"), false);
  assert.equal(passport.recordVisit("singularity-bunnies"), false);

  assert.equal(passport.setEnabled(true, false), true);
  assert.equal(passport.hasVisited("singularity-bunnies"), false);
  assert.equal(passport.recordVisit("singularity-bunnies"), true);
  assert.equal(passport.hasVisited("singularity-bunnies"), true);
});

test("malformed or unavailable browser storage fails closed to an empty journey", async () => {
  const source = await read("assets/js/workshop-passport.js");
  const malformed = createStorage({
    "singularity.workshop.visitor-passport.v1": "{not valid JSON"
  });
  const malformedPassport = loadPassport(source, malformed);
  assert.equal(malformedPassport.hasVisited("singularity-bunnies"), false);
  assert.equal(malformedPassport.getSnapshot().enabled, true);
  assert.equal(Object.keys(malformedPassport.getSnapshot().visits).length, 0);

  const unavailable = {
    getItem() { throw new Error("storage blocked"); },
    setItem() { throw new Error("storage blocked"); }
  };
  const unavailablePassport = loadPassport(source, unavailable);
  assert.equal(unavailablePassport.hasVisited("singularity-bunnies"), false);
  assert.equal(unavailablePassport.recordVisit("singularity-bunnies"), false);
  assert.equal(unavailablePassport.setEnabled(false, true), false);
});
