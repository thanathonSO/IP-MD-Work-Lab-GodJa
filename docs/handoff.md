# Current handoff

This file is one replaceable checkpoint for another AI agent or session. It does not assign work or replace [AGENTS.md](../AGENTS.md). Detailed evidence belongs in linked files, not copied logs.

## Current checkpoint

- **Task/status** Emerald Products CRUD is implemented on `week6-ip`. The [API contract](contracts/products.v1.md) remains proposed.
- **Scope** The new endpoint uses the existing SQLite `resources` table and maps `isActive` to `isAvailable`. The health and catalog endpoints still pass their regression tests.
- **Red/Green** From `microservices/`, `DATABASE_PATH=:memory: bun test test/product.test.ts` initially failed because the routes returned 404. After implementation the 20 focused cases passed. The [CRUD tests](../microservices/test/product.test.ts) use a separate in-memory database populated by the repository migrations.
- **Package check** `bun --bun run check` passed with Bun 1.4.2, including ESLint, TypeScript, and 39 tests.
- **Runtime check** Applied `bun run db:migrate` to a fresh SQLite database and started `bun run start`. Health, catalog, and all five CRUD routes were exercised over HTTP, including 404, 409, and 422 responses. Prepared the default local database with `bun run db:migrate` and stopped the smoke-test server.

## Resume

At the repository root:

```sh
git status --short --branch
git rev-parse HEAD
```

Compare the branch, commit and working changes with the checkpoint and latest user instruction. Preserve unrelated changes. Open only the task-relevant canonical docs, code and evidence. Rerun checks when relevant code or the execution environment has changed.

## Replace this checkpoint before pausing

Record the task and acceptance criteria; status (active, blocked or completed); authorized scope; branch and last observed commit; changed/uncommitted paths; decisions needed to continue; exact checks with actual results and evidence paths; blocker; and one concrete next action. Identify uncommitted work separately from the observed commit.

Keep one checkpoint. Move a completed cross-scope request to [Change Requests](change-requests/index.md) and its numbered archive record. Do not append chat transcripts or old checkpoints here.
