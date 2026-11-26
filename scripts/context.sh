#!/usr/bin/env bash
# The session briefing: what the project is, where it stopped, what is next.
# Reads only local files and the last few commits — no network, no API keys.
set -uo pipefail

cd "$(dirname "$0")/.." || exit 1

echo
echo "IMPRINT — session briefing"
echo "────────────────────────────────────────────────────────────"
sed -n '1,12p' MEMORY.md | sed '/^$/d' | sed 's/^/  /'
echo
echo "STATE"
grep -E '^\|' MEMORY.md | sed -n '3,12p' | sed 's/^/  /'
echo
echo "NEXT ACTIONS"
sed -n '/^## 8\. Next actions/,/^## 9\./p' MEMORY.md | grep -E '^[0-9]+\.' | sed 's/^/  /'
echo
echo "CURRENT SPRINT"
grep -E '^\| ' docs/AGENT-WORKFLOW.md | sed -n '1,6p' | sed 's/^/  /'
echo
echo "LAST COMMITS"
git --no-pager log --oneline -5 2>/dev/null | sed 's/^/  /' || echo "  (no git history)"
echo
echo "WORKING TREE"
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  git status --short | sed 's/^/  /'
  echo "  ↑ uncommitted — commit before you stop"
else
  echo "  clean"
fi
echo
echo "LOCAL SERVER"
if [ -f /tmp/imprint-dev.pid ] && kill -0 "$(cat /tmp/imprint-dev.pid)" 2>/dev/null; then
  echo "  running (pid $(cat /tmp/imprint-dev.pid)) — logs: /tmp/imprint-dev.log"
else
  echo "  not running — start with ./scripts/dev-preview.sh 3000"
fi
echo
echo "CHECKS"
echo "  bun run typecheck && bun run build"
echo
