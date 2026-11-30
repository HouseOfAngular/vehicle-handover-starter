#!/usr/bin/env bash
# Starts the backend (http://localhost:8080) and the frontend (http://localhost:4200).
set -euo pipefail
cd "$(dirname "$0")"

source ./check-node.sh

for app in backend frontend; do
  if [ ! -d "$app/node_modules" ]; then
    (cd "$app" && npm ci)
  fi
done

(cd backend && exec node_modules/.bin/nest start --watch) &
backend_pid=$!
(cd frontend && exec node_modules/.bin/ng serve) &
frontend_pid=$!

trap 'kill "$backend_pid" "$frontend_pid" 2>/dev/null' EXIT
wait
