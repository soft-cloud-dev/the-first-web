#!/bin/sh
set -eu
export JB_ALLOW_NODEENV=0
export BASE_URL="${BASE_URL:-}"
command -v node
command -v npm
node --version
npm --version
python --version
python -m pip --version
jupyter book --version
jupyter book clean --all -y
jupyter book build --html --strict
python tools/stage_site.py _build/html
test -s _build/html/index.html
test -s _build/html/infrastructure/index.html
test -s _build/html/connectivity/index.html
test -s _build/html/distributed-systems/index.html
test -s _build/html/identity/index.html
test -s _build/html/tokens.css
test -s _build/html/favicon.ico
test -s _build/html/assets/networks-identity-kit.zip
echo "Build OK: _build/html"
