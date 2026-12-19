# Singularity City Pages experience

**Purpose:** publish City as a navigable spatial institution in the Workshop universe. City is not a decorative map or a launcher menu: its authoritative domain is place identity, geography, districts, parcels, structures, routes, civic state, services, and the entrances through which visitors discover independently owned Experiences.

## Authority boundaries

- City owns spatial/civic identities, city-level relationships, visitor navigation, and City-owned records.
- Physics owns terrain generation and physical evolution; City consumes versioned outputs and preserves spatial identity/provenance.
- Economy owns economic vocabulary and transaction/settlement semantics; City may present places and fixtures without claiming payment or production commerce.
- Renderer and Visualize own representation and visual output; City owns the spatial data being represented.
- StoryBuilder owns authored narrative canon, chronology, claims, and provenance; City does not convert a fixture or visitor notebook into canon.
- CiAi owns CI evidence and the reusable Pages deployment boundary.

The Pages workflow checks out the Visualize-owned Soldier Field WebGPU runner for a bounded visitor lab. That source checkout is an explicit build relationship, not a claim that City owns or duplicates the renderer. The connected district catalog now includes both Civic Quarter and Workshop Campus; Workshop Campus adds the Capability Foundry, Research Laboratories and Creator Commons with shared parcel/building/room/place/entrance identities and connected mobility, transit, utilities and services. The district explorer, first-person street view, isometric view and nested building reader resolve both connected models through the same catalog and preserve the selected district identity across view transitions.

## Inhabited Genesis direction

The intended next step is a continuous first-person world in which the visitor can move while City world revisions unfold. This is an architecture target, not current Pages functionality. City supplies stable spatial identities and world revisions; Physics owns collision/physical outcomes; the host supplies movement input and camera; Renderer/Visualize present the same world. The current browser footprint guard is a temporary synthetic-fixture constraint, not Physics integration. See [Inhabited Genesis and Physics Handoff](INHABITED_GENESIS_AND_PHYSICS_HANDOFF.md) and [Physics integration issue #73](https://github.com/TrentBest/TheSingularityWorkshop.Physics/issues/73).

- Pushes and pull requests targeting `development` validate the static City experience and its source-backed tests.
- The artifact includes the City files, the checked-out Visualize lab, exact `build.json` provenance, a generated `storybuilder-destination.json` declaration bound to the exact source SHA, and CiAi repository/progress declarations. The first-person and isometric entrances are both copied into the artifact and checked as shipped outputs; both resolve connected districts from the catalog, preserve district identity on transitions, and the isometric view supports keyboard movement and reduced-motion behavior.
- CiAi validates the repository manifest and weighted progress declaration.
- A push to `development` deploys automatically after the City build and CiAi repository/progress contracts pass. Pull requests validate without publishing; a manual `workflow_dispatch` with `deploy=true` remains available for explicit redeployment.
- The deploy job calls CiAi's reusable workflow pinned to `1f47f5b2a3e806ba0ab70fcc2d5ca53e48bdabdf`.

A successful artifact build does not prove that a public deployment succeeded or that every City service, persistence path, resident, or Experience integration is implemented. The City Notebook remains browser-local unless a separately verified host persistence contract is active.

## Shared Workshop signature

The Pages assembly stamps the StoryBuilder 👐 JAZZ HANDS signature and return-to-StoryBuilder link onto every HTML document in the artifact, including nested experiences such as the bundled Visualize lab. The stamp is idempotent, validated by a regression test, compact, responsive, and motion-aware. This is a shared navigation/identity mark, not evidence of runtime integration.

## CiAi declarations

The repository manifest records the Visualize runner as a Pages build dependency and CiAi as the pinned deployment/validation dependency. Physics, Economy, StoryBuilder, and destination Experiences remain domain relationships unless a source-backed build contract establishes otherwise.

The first-person visitor is constrained by parcel-derived building footprints in the connected synthetic district; this is a navigation guard, not a Physics-owned collision or terrain solver. Regression coverage asserts that the visitor cannot walk through authored building volumes. The generated StoryBuilder declaration describes the City-specific narrative beats, ownership boundaries, and implemented/illustrative/verified claims. The regional Genesis cinematic now consumes the versioned regional snapshot's eight illustrative chronology stages and optional Genesis presentation extension: a 42-second Canvas2D landing-to-civilization time-lapse, twelve differentiated urban-center profiles, two conceptual orbital-transfer/space-elevator towers, animated inhabitant and wildlife traces, and 6,240 deterministic authored presentation forms. These forms are presentation geometry—not authoritative City buildings, surveyed parcels, a population model, or a validated urban-growth simulation. The regional concept remains schematic, proposed, and non-georeferenced; its chronology and the “300 YEARS LATER” marker remain provisional until StoryBuilder review. The Genesis chronology caption is a polite, atomic live status region: each snapshot-backed beat is exposed to assistive technology as it changes instead of being hidden from the accessibility tree. Skip and replay remain native buttons; reduced-motion users receive the completed scene without the time-lapse. The declaration also covers two connected synthetic district proofs and the Workshop Campus arrival, first-person and isometric controls, accessibility behavior, and contextual Workshop handoffs. The district source identity/revision contract is now checked by the same Pages validation suite and is documented as a future Renderer snapshot prerequisite, not as a live simulation integration. StoryBuilder owns the shared narrative contract; City owns the technical implementation and validates every local claim. The progress declaration leaves workstream completion unassessed. It does not infer percentages from the number of pages, fixtures, schemas, or documentation files. The exact-SHA destination declaration is the handoff artifact; StoryBuilder-side consumption or acknowledgement is not verified by this repository build.

## Local verification

The Pages workflow's static validation and Node test commands are the authoritative reproducible path for the current visitor artifact. See `.github/workflows/pages.yml` and the City-specific architecture/model documentation for the exact source and test boundaries.
