# Task → skill → route

Phase 2 of `AGENTS.md` §8 asks one question before building: does something already cover this?
This table is the answer for Imprint. When the task matches a row, read that skill first; when it
matches no row, the route in `AGENTS.md` §2 is the whole method.

`bun run route "the task"` names the route. This file names the skill.

## Map

| Task | Route | Skill | What it changes here |
|---|---|---|---|
| Deploy, publish, Workers config | `ship` | `wrangler` | `wrangler.jsonc`, `deploy.json`, asset bindings |
| Port to Workers / choose an adapter | `ship` | `nextjs-on-cloudflare` | Only if the app leaves Vite; researched, not adopted |
| Judge a UI change against the guidelines | `review` | `web-design-guidelines` | Findings for `docs/DESIGN-SYSTEM.md`, not taste |
| Design one screen that reads as intentional | `build` | `frontend-design` | Tokens and type in `src/styles.css` |
| Tokens, colour, component states | `build` | `design-system` | `src/styles.css` (`@theme`) and `scripts/check-tokens.sh` |
| Isolate a branch before a risky change | `build` | `using-git-worktrees` | Already isolated: this chat's checkout is a linked worktree, so no new one is created |
| Draw a module boundary / deep interface | `build` | `codebase-design` | `src/lib/imprint.ts` is the file this exists for |
| A decision that is expensive to get wrong | `fix` | `doubt-driven-development` | `src/lib/recipe.ts`, metrics, `src/shared/validate.ts` |
| Confirm an API or library fact | `research` | `source-driven-development` | Before any dependency is added |
| A bug that deserves a failing test first | `fix` | `tdd` | Recall, adaptivity, ROI maths |
| Browser sweeps that produce `audit/` | `review` | `playwright-best-practices`, `agent-browser` | The PNGs the archive exists to carry |
| Write a spec before a multi-capability change | `doc` | `spec-driven-development` | `docs/PRODUCT-PLAN.md` successors |
| Edit `AGENTS.md`, `CLAUDE.md` or a skill | `doc` | `writing-for-agents` | The protocol itself |
| Split work across agents | `delegate` | `subagent-driven-development` | The board in §7 |
| Animate between states without a library | `build` | `vercel-react-view-transitions` | Console route transitions |
| Choose a model or compare benchmarks | `research` | `huggingface-best` | Before `docs/RECIPE.md` claims a model anything |
| Model call through OpenRouter | `build` | `openrouter-typescript-sdk`, `create-agent` | The `generateModules` replacement |
| Supabase project work | `build` | `supabase` | Not used: the plan is D1 (B5) |
| Resolve a merge conflict | `fix` | `resolving-merge-conflicts` | — |
| Isolate a change from the working tree | `build` | `using-git-worktrees` | — |

## Skipped, and why

- **Sandbox skills** (`sandbox-stable`, `sandbox-next`) — no `@cloudflare/sandbox` here.
- **Cloud/infra planners** (`azure-enterprise-infra-planner`) — no cloud beyond Workers.
- **Framework starters** (`netlify-ai-gateway`, `clerk-expo`, `expo-examples`) — wrong host and
  wrong platform; Imprint has no mobile build and no Netlify Functions.
- **`imagegen-*`, `brandkit`** — this project's imagery is in `public/images`; it does not generate
  new art per session.
- **`vitest`** — no test suite is wired. When B1 lands an eval set, this becomes the row that
  matters, and it should be added with the tests rather than before them.

A row is added when a task recurs, not when a skill exists.
