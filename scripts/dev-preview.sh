#!/usr/bin/env bash
# Start the Imprint dev server for the cloud preview.
# Usage: ./scripts/dev-preview.sh [port]
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.bun/bin:$PATH"
PORT="${1:-3000}"
HOSTS="${__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS:-auwz6nxwaa-3000.agent37.app,pv-57a3fd317b17-a37l-1c513396-a84b-494b-952f-b2ed3d142873.freebuff.site}"
__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS="$HOSTS" setsid nohup bunx vite --host 0.0.0.0 --port "$PORT" > /tmp/imprint-dev.log 2>&1 &
echo $! > /tmp/imprint-dev.pid
sleep 7
curl -s -o /dev/null -w "root=%{http_code}\n" -m 10 "http://127.0.0.1:$PORT/"
echo "pid=$(cat /tmp/imprint-dev.pid) log=/tmp/imprint-dev.log"
