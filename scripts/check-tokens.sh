#!/usr/bin/env bash
# Token guard: components must reference a token, never a raw hex value.
# Tokens themselves live in src/styles.css, which is the one file allowed to hold hex.
#   0 = clean · 1 = a component bypassed the token layer
set -euo pipefail
cd "$(dirname "$0")/.." || exit 1

# src/lib/channels.ts is exempt on purpose: its hex values are each provider's own
# brand chrome (WhatsApp green, Slack aubergine), not this product's UI tokens.
hits=$(grep -rnE '#[0-9a-fA-F]{3,8}\b' src --include='*.tsx' --include='*.ts' 2>/dev/null \
  | grep -v '^src/lib/channels.ts:' || true)

if [ -n "$hits" ]; then
  echo "$hits"
  echo
  echo "✗ raw hex in a component — add a token to src/styles.css and use its class"
  exit 1
fi

echo "✓ tokens clean — no raw hex outside src/styles.css"
