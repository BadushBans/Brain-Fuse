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
