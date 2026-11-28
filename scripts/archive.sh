#!/usr/bin/env bash
# Build the downloadable backup of this workspace.
#
#   bun run archive             -> /tmp/imprint-workspace.tar.gz
#   bun run archive --no-verify  build only, skip the extract-and-compare pass
#
# The EXCLUDES list below is the single source of truth for what a backup holds.
# It is deliberately NOT .gitignore: .gitignore decides what is *committed*, this
# decides what is *backed up*, and the two answer different questions.
#
#   ./audit/        gitignored (local screenshots) but included here. It is the review
#                   evidence the Trust & Evidence role in docs/AGENT-WORKFLOW.md needs
#                   ("an auditor accepts the export without a call"), so a backup that
#                   drops it is not a backup.
#
# Output goes to /tmp so the archive can never contain itself. Tar writing a file
# it is reading exits 0 with "file changed as we read it" — which is why this script
# never trusts an exit status alone: it extracts and diffs, every run.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD

OUT="${ARCHIVE_OUT:-/tmp/imprint-workspace.tar.gz}"
VERIFY=1

for arg in "$@"; do
  case "$arg" in
    --verify) VERIFY=1 ;;
    --no-verify) VERIFY=0 ;;
    -h | --help) sed -n '2,6p' "$0"; exit 0 ;;
    *)
      echo "archive: unknown argument: $arg" >&2
      exit 2
      ;;
  esac
done

EXCLUDES=(
  # The deliverable cannot contain itself.
  './public/imprint-workspace.tar.gz'
  # .git here is a worktree pointer file, not an object database: it carries no
  # history, and a dangling pointer in a backup is worse than no pointer.
  './.git'
  # Rebuildable. Restore with `bun install` and `bun run build`.
  './node_modules'
  './dist'
  './.wrangler'
  # Secrets and noise.
  './.dev.vars'
  './.dev.vars.*'
  '*.log'
  '.DS_Store'
  '*/.DS_Store'
)

STAGE=$(mktemp -d "${TMPDIR:-/tmp}/imprint-archive.XXXXXX")
CHECK=$(mktemp -d "${TMPDIR:-/tmp}/imprint-archive-check.XXXXXX")
trap 'rm -rf "$STAGE" "$CHECK"' EXIT

EXARGS=()
for pattern in "${EXCLUDES[@]}"; do EXARGS+=("--exclude=$pattern"); done

# One tool applies the exclude list, so there is one list to keep correct.
tar -cf - "${EXARGS[@]}" -C "$ROOT" . | tar -xf - -C "$STAGE"

# The manifest is evidence, not decoration: every file the recipient holds, hashed.
(
  cd "$STAGE"
  find . -type f ! -name MANIFEST.sha256 -printf '%P\n' | sort | xargs -r sha256sum > MANIFEST.sha256
)

mkdir -p "$(dirname "$OUT")"
tar -czf "$OUT" -C "$STAGE" .

files=$(find "$STAGE" -type f | wc -l)
members=$(tar -tzf "$OUT" | wc -l)
bytes=$(stat -c %s "$OUT")
pngs=$(find "$STAGE/audit" -name '*.png' 2>/dev/null | wc -l)

echo
echo "IMPRINT — workspace archive"
echo "────────────────────────────────────────────────────────────"
printf '  output    %s\n' "$OUT"
printf '  size      %s bytes (%s MiB)\n' "$bytes" "$(awk -v b="$bytes" 'BEGIN{printf "%.2f", b/1048576}')"
printf '  files     %s\n' "$files"
printf '  members   %s (files + directories)\n' "$members"
printf '  audit     %s PNGs included\n' "$pngs"
printf '  manifest  MANIFEST.sha256 (%s entries)\n' "$(wc -l < "$STAGE/MANIFEST.sha256")"
echo

if [ "$VERIFY" = 1 ]; then
  tar -xzf "$OUT" -C "$CHECK"

  # A truncated or self-modified tar still exits 0, so compare the bytes.
  if ! diff -r "$STAGE" "$CHECK" > /dev/null; then
    echo "  verify    FAIL — extract does not match the staged source" >&2
    diff -r "$STAGE" "$CHECK" >&2 || true
    exit 1
  fi

  # Sentinel checks: the two members this backup exists to prove are present.
  for sentinel in .gitignore AGENTS.md MEMORY.md scripts/archive.sh audit/pass1-landing.png; do
    if [ ! -e "$CHECK/$sentinel" ]; then
      echo "  verify    FAIL — missing $sentinel" >&2
      exit 1
    fi
  done

  if ! ( cd "$CHECK" && sha256sum --quiet -c MANIFEST.sha256 ); then
    echo "  verify    FAIL — a file does not match its manifest hash" >&2
    exit 1
  fi

  live=$(find "$ROOT/audit" -name '*.png' 2>/dev/null | wc -l)
  if [ "$pngs" -ne "$live" ]; then
    echo "  verify    FAIL — $pngs of $live audit PNGs archived" >&2
    exit 1
  fi

  echo "  verify    OK — extract matches source, manifest hashes clean, $pngs/$live audit PNGs"
  echo
fi
