#!/usr/bin/env bash
# Run comprehensive diagnostics across all services in this repository.
# No sudo required. Tested on macOS/Linux.

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

function step() {
  echo -e "${YELLOW}\n==> $1${NC}"
}

###############################################
# Node (backend + frontend)
###############################################
step "Installing Node dependencies (backend)"
cd "$ROOT_DIR/backend"
if [ -f package-lock.json ]; then
  npm ci --silent
else
  npm install --silent
fi

step "Installing Node dependencies (frontend)"
cd "$ROOT_DIR/frontend"
if [ -f package-lock.json ]; then
  npm ci --silent
else
  npm install --silent
fi

step "Running TypeScript checks (backend)"
cd "$ROOT_DIR/backend"
npm run --silent tsc --noEmit || true

step "Running TypeScript checks (frontend)"
cd "$ROOT_DIR/frontend"
npx --yes tsc --noEmit || true

step "Running ESLint (backend)"
cd "$ROOT_DIR/backend"
npm run --silent lint || true

step "Running ESLint (frontend)"
cd "$ROOT_DIR/frontend"
npm run --silent lint || true

###############################################
# Python (moderation + recommendation)
###############################################
PY_VENV="$ROOT_DIR/.venv_diagnostics"
if ! [ -d "$PY_VENV" ]; then
  step "Creating Python venv at $PY_VENV"
  python3 -m venv "$PY_VENV"
fi
source "$PY_VENV/bin/activate"
python -m pip install --quiet --upgrade pip

step "Installing Python dependencies (moderation)"
if [ -f "$ROOT_DIR/moderation/requirements.txt" ]; then
  pip install --quiet -r "$ROOT_DIR/moderation/requirements.txt"
fi

step "Installing Python dependencies (recommendation system)"
if [ -f "$ROOT_DIR/backend/recommendation_system/requirements.txt" ]; then
  pip install --quiet -r "$ROOT_DIR/backend/recommendation_system/requirements.txt"
fi

step "Running flake8 in moderation service"
flake8 "$ROOT_DIR/moderation" || true

step "Running flake8 in recommendation system"
flake8 "$ROOT_DIR/backend/recommendation_system" || true

deactivate

###############################################
# Summary (placeholder)
###############################################
step "Diagnostics completed. Review the output above for any errors or warnings."

exit 0
