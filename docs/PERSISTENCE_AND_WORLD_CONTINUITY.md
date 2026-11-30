# Persistence and World Continuity

## The promise

Singularity City is meant to be a place that continues to exist when a visitor closes a browser, leaves a district, changes devices, or returns months later. Persistence is therefore a domain capability, not a save button attached to a scene.

The City owns the meaning and identity of its spatial world. A host owns authoritative commits, access enforcement, concurrency, durable storage, recovery and replication. Presentation clients may cache, propose and render state; they do not become the authority merely because they can write a browser store.

## Four distinct persistence scopes

| Scope | What survives | Authority | Current evidence |
|---|---|---|---|
| Published world definition | Stable IDs, authored districts, place catalogues, model schemas and source provenance | Version-controlled City/domain source | Implemented as repository data |
| Visitor-local continuity | Bookmarks, personal notes, last visited place and local journey history | The visitor's browser profile | City Notebook prototype; local only |
| Shared authoritative world | Accepted parcel/building changes, civic decisions, economy outcomes, resident state and world events | Authenticated host and owning domain | Architecture target; not implemented by Pages |
| Derived presentation state | Render meshes, map tiles, indexes, caches and observer summaries | Rebuildable from authoritative records | Derived data; never the sole source of truth |

These scopes must not be conflated. A local save is useful proof of continuity for one visitor, but it is not a shared city save, identity, lease, transaction, civic action or multiplayer world commit.

## Identity before persistence

Persist stable domain identities and relationships, not screen coordinates or DOM state.

- City, district, parcel, place, building, floor and room have stable IDs.
- A place references its owning district and the domain that owns its behavior.
- A building references its parcel; a room references its building and floor.
- Cross-repository experiences are addressed through opaque, versioned entry references, not direct mutation of another domain's records.
- A model revision identifies the schema and source revision used to interpret a record.

A visitor may move a camera or choose a layer without creating a world mutation. A mayor may propose a zoning change, but the proposal is not authoritative until the governing policy and host accept it.

## Command-to-commit lifecycle

```mermaid
flowchart TD
  A[Visitor or domain command] --> B[Resolve stable identity]
  B --> C[Authenticate principal and session]
  C --> D[Authorize action against scope]
  D --> E[Validate domain invariants]
  E --> F[Check expected revision]
  F --> G[Append durable event]
  G --> H[Advance aggregate revision]
  H --> I[Publish committed change]
  I --> J[Update projections and observers]
  D -->|denied| X[Return denial with reason]
  E -->|invalid| Y[Return validation result]
  F -->|conflict| Z[Return conflict and current revision]
  G -->|storage failure| Q[Do not acknowledge commit]
```

The host must fail closed. A timeout, disconnected client, failed write or missing authorization is not a successful commit. Acknowledgement follows durable acceptance, not merely an in-memory mutation.

## Minimum authoritative record envelope

Every persisted domain change should be interpretable without relying on the current UI:

| Field | Purpose |
|---|---|
| `schema` | Versioned event or record contract |
| `aggregateId` | Stable domain object identity |
| `revision` | Monotonic aggregate revision |
| `eventId` | Unique idempotency/deduplication identity |
| `eventType` | Domain action, not a UI gesture |
| `occurredAt` | Host-assigned UTC timestamp |
| `principal` | Authenticated actor or system identity |
| `scope` | City, district, parcel, building or domain scope |
| `correlationId` | Related command/session/workflow |
| `expectedRevision` | Optimistic concurrency precondition |
| `payload` | Validated domain data |
| `provenance` | Source model, ruleset and relevant dependency revisions |

The host assigns authoritative timestamps and revisions. Client-supplied identity, role, permission, timestamp and revision claims are untrusted input.

## Required storage semantics

1. **Durable acknowledgement:** the host does not report a committed mutation until the configured durable boundary has accepted it.
2. **Compare-and-swap:** writes include an expected revision; stale writers receive a conflict instead of silently overwriting newer state.
3. **Idempotency:** retrying the same command/event identity cannot apply the mutation twice.
4. **Append-only history:** accepted changes are auditable; corrections are new events, not history erasure.
5. **Snapshot plus replay:** snapshots accelerate recovery, while the event history remains sufficient to rebuild the aggregate within the retention contract.
6. **Schema evolution:** unknown major versions fail closed; migrations are explicit, tested and attributable.
7. **Transactional boundaries:** a domain transaction either commits its required records together or reports failure. Cross-domain workflows use explicit orchestration/sagas, not imaginary global transactions.
8. **Isolation and authorization:** tenancy, district scope and role grants are checked by the host and owning domain on every command.
9. **Recovery evidence:** crash recovery, torn writes, corruption, duplicate delivery and concurrent writers have executable contract tests.
10. **Projection rebuild:** maps, search indexes, population summaries and renderer caches can be regenerated from authoritative state.

## Domain ownership

| Domain | Authoritative facts it owns |
|---|---|
| Singularity City | Spatial identities, parcel boundaries, place relationships, district governance and City-owned civic decisions |
| Physics | Physical terrain state and physical evolution |
| Economy | Accounts, offers, inventory, pricing, settlement and transaction ledger |
| SURPS / Experiences | Character, role, world-specific simulation and experience state |
| ServerApp / host | Sessions, authenticated principals, storage orchestration, durable commit boundary and service lifecycle |
| FSM_COS / policy | Runtime composition and arbitration inputs; it does not silently assume domain ownership |

A City event may reference an Economy transaction or Physics terrain revision. It must not copy or mutate the other domain's authoritative record.

## Visitor-local proof: City Notebook

The Pages experience now includes a small local continuity experiment. A visitor can select a published place, record a visit, write a personal note and export the notebook as JSON. The notebook is versioned, bounded and stored in that browser's local storage.

This demonstrates a real but deliberately narrow persistence property: the visitor can return to the same browser profile and recover their own notes. It does not identify the visitor, synchronize devices, share notes, grant access, change the City model or create authoritative world state. Clearing browser storage removes this local copy; exporting is the visitor's portable backup.

## Integration contract for the persistent host

The City-to-host seam should expose domain-neutral operations rather than a City-specific database:

- Read an aggregate and its current revision by stable identity.
- Submit a validated command with principal, scope, expected revision and idempotency key.
- Receive a committed revision and durable event reference, or a typed denial, validation error, conflict or storage failure.
- Subscribe to committed changes using resumable cursors.
- Read snapshots and replay history under explicit authorization.
- Query projections without granting projection stores authority to mutate domain state.

ServerApp already has a bounded durable file-store implementation for the bot-build registry. That is useful evidence for journaling, checkpoints and recovery, but it is not yet a general City world-state store. The City integration must reuse proven storage semantics only after the host exposes and tests an appropriate domain-neutral contract.

## Roadmap and acceptance gates

### Gate 1 — Published identity
- [x] Versioned City catalog, blueprint and connected district fixtures.
- [x] Stable IDs across parcels, buildings and room records in the Civic Quarter fixture.
- [x] Explicit ownership/provenance and synthetic-data disclosures.
- [ ] Extend identity coverage to every district's authored parcels and places.

### Gate 2 — Visitor continuity
- [x] Browser-local, versioned notebook with visit history and place notes.
- [x] Portable JSON export.
- [ ] Add import with schema validation and conflict policy.
- [ ] Add an explicit privacy/reset control and test storage quota/error paths.

### Gate 3 — Authoritative persistence
- [ ] Host-owned authenticated principal and session contract.
- [ ] Domain-neutral aggregate store with revisions, idempotency and durable commit semantics.
- [ ] Append-only event journal, snapshot/replay and crash-recovery contract checks.
- [ ] City adapter for parcel, building, civic and visitor-presence aggregates.
- [ ] Explicit cross-domain orchestration for Physics, Economy and Experiences.

### Gate 4 — Living shared City
- [ ] Multiple visitors observe the same committed world revision.
- [ ] Reconnect resumes from a durable cursor and reconciles missed changes.
- [ ] City proposals are distinct from approved/committed state.
- [ ] World history can be inspected and replayed without trusting a rendered scene.
- [ ] Performance and recovery are measured under realistic concurrent workloads.

## Non-goals and honesty

GitHub Pages is a static presentation host. It can serve the published model and run visitor-side code, but it cannot provide authenticated shared state, durable server commits, authoritative simulation or multi-user synchronization by itself. Do not label a local-storage demonstration as persistent multiplayer, and do not call a proposed host contract implemented until a real adapter and its failure/recovery tests exist.

The goal is not simply to remember a save file. The goal is a world whose identity, history, rules and consequences remain coherent across every experience that enters it.
