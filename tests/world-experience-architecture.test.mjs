import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const world = await readFile(new URL("../docs/MASSIVE_WORLD_SIMULATION_ARCHITECTURE.md", import.meta.url), "utf8");
const play = await readFile(new URL("../docs/PLAYER_EXPERIENCES_AND_FSM_USERIO.md", import.meta.url), "utf8");

test("world architecture supports scale, eras, fidelity and GPU execution without conflating rendering and simulation", () => {
  for (const phrase of [
    "World / region", "Structure / floor / room", "Temporal scale and eras",
    "Simulation fidelity and scheduling", "GPU and compute architecture",
    "aggregate-to-agent", "CPU reference implementation", "Physics",
    "Renderer", "Visualize", "FSM_API", "FSM_UserIO", "SURPS",
    "A giant static scene is not a massive simulation"
  ]) assert.ok(world.includes(phrase), `Missing world architecture contract: ${phrase}`);
});

test("player pathways extend beyond crime and include an original taxi-rush experience", () => {
  for (const phrase of [
    "Taxi, shuttle and courier", "Transit operator", "Emergency response",
    "Builder and urban planner", "Engineer and maintainer",
    "Resident and community life", "Merchant and entrepreneur",
    "Explorer and researcher", "Civic and political life", "SURPS adventures",
    "Taxi-rush homage"
  ]) assert.ok(play.includes(phrase), `Missing player pathway: ${phrase}`);
});

test("FSM_UserIO integration preserves semantic intent, host authority and honest readiness", () => {
  for (const phrase of [
    "SemanticIntent(string Name, ulong? ProtocolId = null)",
    "source adapter", "City host policy", "authorization/validation",
    "not permission", "The current City browser preview does not yet meet this gate",
    "at least two distinct modalities", "stale revisions", "persistence failures"
  ]) assert.ok(play.includes(phrase), `Missing FSM_UserIO integration safeguard: ${phrase}`);
});
