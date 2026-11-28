# AGENTS.md — the protocol

**Route it. Budget it. Stop it.** Three decisions before the first tool call. The rest of this
file is the detail behind them, and it is short on purpose.

`bun run route "the task in a sentence"` prints all three for the task in front of you.
State lives in `MEMORY.md`; owners and the board live in `docs/AGENT-WORKFLOW.md`.

## 1. Two questions before the first tool call

1. **Where is the material?** In this conversation, or on disk? In the conversation → read
   nothing. On disk → count the lines first (`wc -l`) and partition by token budget, not by
   file count: an over-budget batch returns nothing for the files that mattered, which is a
   round trip that buys nothing.
2. **Which route?** `doc` · `fix` · `build` · `review` · `delegate` · `research` · `ship`.
   When two fit, take the one with the smaller first move.

## 2. The routes

| Route | First call | Ends when | Reads |
|---|---|---|---|
| `doc` | none — classify the material on paper | a stranger rebuilds the state from pointers, decisions and deltas | 0–2 files |
| `fix` | reproduce it: one command or probe | the failing check goes green, and only it is re-run | ≤3 files, after the repro |
| `build` | the files the change lands in, plus the check that will judge it | the named behaviour works and one check proves it | ≤4 files |
| `review` | the artefact, and the claim it makes | every finding carries evidence and one action; a clean result reads "clean" | ≤2 files |
| `delegate` | the packet, then dispatch | each agent holds a packet, a budget and one blocker question | ≤1 file |
| `research` | one search, three queries | the question is answered from sources, or the gap is named | ≤3 sources |
| `ship` | the build and verify command | the environment answers on its real origin | 0 files |

## 3. Budget

- **Reads:** 15k tokens per call. Sizes before content. Two rounds is normal; three means the
  partition was wrong.
- **Writes:** one file per intent; large documents land in sections so a failure costs one
  section. Re-read only a file you changed.
- **Relevance:** a line that no longer changes behaviour is deleted whole, not trimmed. Detail
  belongs to the doc that owns it — this file points, it does not store.

## 4. The ladder (for anything that smells like trial and error)

Write one line per rung, and stop at the rung where a change has exactly one cause:

> symptom → mechanism → cause → constraint → lever

Two consecutive rungs with no new fact means the fact is missing; fetch that one fact in one
call. Ten changes tried is a ladder with no rungs written down.

## 5. Delegation packet

`docs/AGENT-WORKFLOW.md` §4 is the packet: what changed · evidence · what is now true · what is
still false. Add two fields here — a **budget** (reads, writes) and the **single question** that
unblocks the agent. An agent that has to ask twice was handed an unfinished packet.

## 6. Stop rules

- Write the sentence that ends the work before starting it. Work without one expands to fill
  the material available.
- A check counts only if it ran in this turn and its status was read.
- Copying a source into a second file is a loss: the copy drifts. An archive is pointers,
  decisions and deltas.
- When a fork costs more than 5× either way, ask one question and wait. Every other choice is
  made, with the assumption stated in one line.

## 7. Pointers

- `MEMORY.md` — state, limits, next actions (one screen).
- `docs/AGENT-WORKFLOW.md` — owners, refusals, the board, handoffs.
- `bun run context` — the briefing: state, sprint, last commits, server, tree.

## 8. Core Execution & Reasoning Protocol

Phases run in order. Phase 3 is a gate: nothing is written until it passes.

### Phase 1 — Dual-Lens + Branch Mapping

Read every request twice, in one pass, against the same material:

- **Insider lens** — the author's reading: the words taken literally, against this repo's
  conventions.
- **Outsider lens** — a stranger's reading ("Part Lucas", no conversation history): what the
  artefact claims to someone who sees only the result, and where that claim breaks.

A finding both lenses reach is a defect. A finding only one reaches is a preference until
evidence makes it a defect.

Then map the branches before choosing one:

| Field | Answers |
|---|---|
| **Branch** | The named alternative — one per line, never "the obvious way" alone |
| **Cost** | Files touched, and the one check that would prove it |
| **Reversibility** | One command back, or a migration |
| **Failure mode** | How it looks in six weeks, at 3am, to someone else |
| **Verdict** | Chosen or rejected, with the single fact that decided it |

A branch with no failure mode written down has not been considered. Two branches that die on the
same fact are one branch.

### Phase 2 — Ecosystem, Skill and Tooling Audit

Before building anything that already exists, in this order:

1. **Skills.** Search the available skills for the task's verb — deploy, test, design, auth, data.
   A skill that covers the task is the default implementation; a hand-rolled version needs its
   advantage written down.
2. **Tooling.** Check what the repo already wires (`package.json`, `scripts/`, `docs/`) before
   adding a dependency or a script.
3. **Ecosystem.** For a service the project does not use yet, research the options instead of
   recalling one, and name the constraint that chose it — price, region, binding, lock-in.
4. **Model and retrieval.** Ask whether the work is a model call, a retrieval call, or neither. A
   claim about routing, RAG or a model tier that cannot be pointed at in the workspace is not a
   capability — say "not implemented" and stop.

The phase closes with one line per category: **used** (and where) · **skipped** (and why).

### Phase 3 — Gatekeeping

No edit until all five are true, and each is a sentence rather than a feeling:

- [ ] **Stop rule written** — the sentence that ends the work (§6).
- [ ] **Route named** — one of the seven (§2), with its read budget.
- [ ] **Branch chosen** — from Phase 1, with its rejection reason.
- [ ] **Blast radius listed** — every file the change touches, and every file that reads it.
- [ ] **Go given** — for anything destructive, irreversible or outside the request: the user's
      explicit approval, before the first write.

A gate failing on one line stops the work and asks one question. It does not proceed with a
caveat.
