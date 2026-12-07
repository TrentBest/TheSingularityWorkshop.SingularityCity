import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const script = new URL("../scripts/stamp-jazz-hands.py", import.meta.url);
const source = readFileSync(script, "utf8");

test("Jazz Hands stamp includes the shared StoryBuilder return mark and accessibility treatment", () => {
  assert.match(source, /id="singularity-jazz-hands"/);
  assert.match(source, /https:\/\/trentbest\.github\.io\/StoryBuilder\//);
  assert.match(source, /👐/);
  assert.match(source, /prefers-reduced-motion:reduce/);
  assert.match(source, /JAZZ_HANDS_STAMPED=/);
});

test("every HTML document is stamped and repeated builds remain idempotent", () => {
  const root = mkdtempSync(join(tmpdir(), "city-jazz-hands-"));
  try {
    mkdirSync(join(root, "nested"));
    writeFileSync(join(root, "index.html"), "<html><head></head><body><main>City</main></body></html>");
    writeFileSync(join(root, "nested", "lab.html"), "<html><head></head><body><main>Lab</main></body></html>");
    const first = spawnSync("python3", [script.pathname, root], { encoding: "utf8" });
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /JAZZ_HANDS_STAMPED=2/);
    for (const file of [join(root, "index.html"), join(root, "nested", "lab.html")]) {
      const html = readFileSync(file, "utf8");
      assert.match(html, /id="singularity-jazz-hands"/);
      assert.match(html, /id="singularity-jazz-hands-style"/);
    }
    const firstHtml = readFileSync(join(root, "index.html"), "utf8");
    const second = spawnSync("python3", [script.pathname, root], { encoding: "utf8" });
    assert.equal(second.status, 0, second.stderr);
    assert.match(second.stdout, /JAZZ_HANDS_STAMPED=2/);
    assert.equal(readFileSync(join(root, "index.html"), "utf8"), firstHtml);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
