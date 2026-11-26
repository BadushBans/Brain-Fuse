#!/usr/bin/env bash
# The router. Names the route, the first tool call, the budget and the stop rule
# before any work starts. Deterministic keyword triage — no network, no model.
#
#   bun run route "write the conversation into a markdown file"
#
# The point is not cleverness. It is that the first tool call is decided here,
# before the agent improvises one, and that the work has a sentence that ends it.
set -uo pipefail

task="${*:-}"
if [ -z "$task" ]; then
  echo "usage: bun run route \"the task in a sentence\"" >&2
  exit 2
fi

low=$(printf '%s' "$task" | tr '[:upper:]' '[:lower:]')
hit() { printf '%s' "$low" | grep -Eq "$1"; }

route=unclear
hit 'delegat|split (the )?work|parallel|subagent|hand ?off|board|assign' && route=delegate
[ "$route" = unclear ] && hit 'research|find out|compare|look ?up|which (service|tool|provider)|docs for|pricing|best practice' && route=research
[ "$route" = unclear ] && hit 'review|audit|assess|critique|post-?mortem|retro|critique|why did' && route=review
[ "$route" = unclear ] && hit 'fix|bug|broken|fails?|error|crash|regress|slow|wrong|not working' && route=fix
[ "$route" = unclear ] && hit 'deploy|publish|release|go live|dns|workers|ship' && route=ship
[ "$route" = unclear ] && hit 'doc|markdown|\.md\b|transcript|conversation|readme|write ?up|write .* (in)?to (a )?file|explain|spec|plan\b|archive|copy|summar|handbook|brief|memo' && route=doc
[ "$route" = unclear ] && hit 'build|add |implement|wire|creat|feature|screen|page|api|adapter|component' && route=build

line() { printf '  %-9s %s\n' "$1" "$2"; }

echo
echo "IMPRINT — route"
echo "────────────────────────────────────────────────────────────"
printf '  task      %s\n' "$task"
printf '  route     %s\n' "$route"
echo

case "$route" in
doc)
  echo "  why       a document is the deliverable"
  echo
  line "first" "none — the material is probably already in this conversation"
  line "check" "does the ask say 'copy', 'download', 'email it'? then it is portability, not a repo dump"
  line "reads" "0–2 files. An archive is pointers, decisions and deltas — never a second copy of the tree"
  line "writes" "1 file, in sections; a failure costs one section, not the work"
  line "ends" "a stranger rebuilds the state from this file alone, without the repo"
  ;;
fix)
  echo "  why       something is wrong and the cause is unknown"
  echo
  line "first" "reproduce it — one command or probe, before reading any source"
  line "reads" "≤3 files, and only the ones the repro points at"
  line "writes" "≤2 files: the cause, then the check"
  line "ladder" "symptom → mechanism → cause → constraint → lever; stop where one cause remains"
  line "ends" "the failing check goes green, and only it is re-run"
  ;;
build)
  echo "  why       a capability is missing"
  echo
  line "first" "the files the change lands in, plus the check that will judge it"
  line "reads" "≤4 files. Sizes first if the set is larger, then partition"
  line "writes" "≤4 files, one intent each"
  line "ends" "the named behaviour works and one check proves it — not 'it compiles'"
  ;;
review)
  echo "  why       something exists and needs judging"
  echo
  line "first" "the artefact, and the claim it makes"
  line "reads" "≤2 files; findings come from evidence, not from reading everything"
  line "writes" "1 file, or none — silence is a valid result"
  line "ends" "every finding carries evidence and one action; a clean result says 'clean'"
  ;;
delegate)
  echo "  why       the work splits across agents"
  echo
  line "first" "the packet (docs/AGENT-WORKFLOW.md §4), then dispatch"
  line "reads" "≤1 file — enough to write the acceptance line"
  line "writes" "1 file: the board, one card per agent"
  line "ends" "each agent holds a packet, a budget and one blocker question"
  ;;
research)
  echo "  why       the fact lives outside the workspace"
  echo
  line "first" "one search with three queries — never one query per round trip"
  line "reads" "≤3 sources; cite them or say the gap out loud"
  line "writes" "1 file, only if the finding outlives the session"
  line "ends" "the question is answered from sources, or the gap is named"
  ;;
ship)
  echo "  why       the artefact must leave this machine"
  echo
  line "first" "the build and verify command"
  line "reads" "0 files"
  line "writes" "1 command"
  line "ends" "the environment answers on its real origin — a receipt is not a verification"
  ;;
unclear)
  echo "  why       the ask does not name a deliverable"
  echo
  line "first" "none. Ask the one question that settles the route"
  line "reads" "0 files until the answer arrives"
  line "writes" "0"
  line "ends" "one sentence names what exists at the end"
  ;;
esac

echo
echo "  budget    15k tokens per read call · sizes before content · two rounds is normal"
echo "  fork      if the two readings cost more than 5× apart, ask once and wait"
echo
