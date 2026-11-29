# GitHub report — what is in the repository, and what is not

Repository: **BadushBans/Brain-Fuse** · branch pushed: `main`
Last verified: **2026-11-29**, session 6

This is the answer to "is GitHub up to date with everything we built?". It is a status page, not
a backlog: the board lives in `docs/AGENT-WORKFLOW.md` §7, state lives in `MEMORY.md`.

---

## 1. Verified state

| Check | Result |
|---|---|
| Working tree | clean (`git status --porcelain` empty) |
| Files tracked | **76** |
| Head | `git log -1` — this file ships inside the commit it describes, so a pinned SHA would be stale the moment it is written |
| Push to `main` | **up to date** — the remote already holds this commit |
| Ignored on purpose | `audit/` (10 review PNGs), `node_modules/`, `dist/`, `.wrangler/`, `.dev.vars*`, `*.log` |

A push reporting `Everything up-to-date` is the strongest evidence available from this workspace:
git had nothing to send because `main` already matched the local head. It is not proof that the
remote tree renders — only a browser check on GitHub would prove that.

## 2. What is tracked, by area

| Area | Files |
|---|---|
| Root | `README.md`, `AGENTS.md`, `MEMORY.md`, `1.MD`, `package.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts`, `wrangler.jsonc`, `deploy.json`, `index.html`, `.gitignore` |
| Docs | `AGENT-WORKFLOW.md`, `RECIPE.md`, `DESIGN-SYSTEM.md`, `CHANNELS.md`, `PRODUCT-PLAN.md`, `SKILLS.md`, `GITHUB-REPORT.md` |
| Scripts | `archive.sh`, `check-tokens.sh`, `context.sh`, `dev-preview.sh`, `postbuild.mjs`, `route.sh` |
| App | `src/App.tsx`, `content.ts`, `main.tsx`, `styles.css` |
| `src/lib` | `api`, `channels`, `cx`, `imprint`, `observer`, `recipe`, `router`, `storage`, `useFocusTrap` |
| `src/pages` | `Home`, `Learner`, `NotFound`, `Pricing` + `app/` (10 files) |
| `src/components` | 13 components |
| `src/sections`, `src/shared`, `src/worker` | `Footer`, `Nav` · `validate.ts` · `worker/index.ts` |
| `public` | `favicon.svg`, 7 WebP images, `imprint-workspace.tar.gz` |

## 3. What is deliberately *not* in Git

| Item | Why | How to get it |
|---|---|---|
| `audit/*.png` (10 files, ~6.3 MB) | Regenerable review evidence; `.gitignore` `/audit/` keeps binaries out of history | The Playwright sweep, or `bun run archive` (the tarball includes them) |
| `node_modules/`, `dist/`, `.wrangler/` | Build output and dependencies, rebuilt from `bun.lock` | `bun install --frozen-lockfile` · `bun run build` |
| `.dev.vars*` | Secrets never enter the repo | Set values in Sites → Secrets |

`public/imprint-workspace.tar.gz` **is** tracked (6.6 MB) because the published site serves it at
`/download/workspace.tar.gz`. It is a snapshot: regenerate it with `bun run archive` and re-copy to
`public/` whenever the tree changes, or the download drifts from the source.

## 4. Hosting state (not stored in Git)

| Environment | URL | Published |
|---|---|---|
| preview | `https://imprint-workspace-bbeg5e-preview.freebuff.site` | **yes** |
| production | `https://imprint-workspace-bbeg5e.freebuff.site` | **no — never deployed** |

Preview being published does not make production live; they are independent.

## 5. The one gap this report cannot close

Production has never been deployed. Publishing it is a product decision (it puts the demo in
front of a public URL), so it is listed here rather than done unasked.
