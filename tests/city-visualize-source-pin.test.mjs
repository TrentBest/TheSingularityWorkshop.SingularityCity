import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("City Pages consumes an exact pinned Workshop Visualize revision", async () => {
  const workflow = await read(".github/workflows/pages.yml");
  const documentation = await read("docs/CITY_EXPERIENCE_CHANNELS.md");
  const lines = workflow.split(/\r?\n/);
  const repositoryLine = lines.findIndex(line =>
    line.trim() === "repository: TrentBest/TheSingularityWorkshop.Visualize"
  );
  assert.notEqual(repositoryLine, -1, "Pages must consume the Workshop Visualize repository");
  const checkout = lines[repositoryLine + 1]?.trim().match(/^ref: ([0-9a-f]{40})$/);
  assert.ok(checkout, "Visualize checkout must use a full immutable commit SHA");
  assert.ok(documentation.includes(checkout[1]), "documentation must identify the exact Visualize source revision");
  assert.ok(workflow.includes("git -C _visualize rev-parse HEAD > _site/visualization-lab/source-revision.txt"));
  assert.ok(workflow.includes("node --test tests/city-visualize-source-pin.test.mjs"));
});
