# Current handoff

This file is one replaceable checkpoint for another AI agent or session. It does not assign work or replace [AGENTS.md](../AGENTS.md). Detailed evidence belongs in linked files, not copied logs.

## Current checkpoint: Web Week 7

Actions 1–3 are complete. The implementation is on `week7-md-actions-1-3` in commit `069907a` (`Action MD (1-3) - Week7`).

### What changed

- The [route plan](web/week7-route-plan.md) describes both pages, the shared menu, and the expected results.
- `/week7` reads the Web JSON fixture and shows resources, an empty message, or an error. The demo login state resets on reload.
- `/week7/account` opens directly. Both pages use the same layout.

### Verification

Commands ran from `web/` with Bun 1.4.2.

| Command | Result |
| --- | --- |
| `bun test test/week7-load.test.ts` | 6 unit tests passed |
| `bun run test:e2e -- e2e/week7-routing-load.spec.ts` | 7 Week 7 cases passed after both pages were added |
| `bun run check` | Lint, type check, build, and 17 Chromium cases passed |

The initial Week 7 E2E run failed all 7 cases while the pages were still missing. The [route plan](web/week7-route-plan.md) records the expected and observed behavior. The pinned Svelte autofixer reported no issues for the three Week 7 components.

### Evidence

Submission images, command logs, and Playwright reports are available locally in `~/Downloads/week7-web-evidence/`. Review the images before submitting the assignment.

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
