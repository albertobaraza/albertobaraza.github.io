#!/usr/bin/env bash

echo ""
echo "Running script '${BASH_SOURCE[0]}'"

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

# Docker is the one requirement: the site is built and served in a container, so the host needs no Ruby.
if command -v docker &> /dev/null && docker compose version &> /dev/null; then
    echo "  [ok] Docker $(docker --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1), with Compose"
else
    echo "  [!!] Docker with the Compose plugin not found. Needed for './scripts/run.sh'." >&2
    exit 1
fi

echo "  [..] Building the Jekyll image (GitHub Pages' own gems; takes a few minutes the first time)"
HOST_UID="$(id -u)" HOST_GID="$(id -g)" docker compose build --quiet site
echo "  [ok] Image ready"

echo ""
echo "  albertobaraza.github.io: setup complete"
echo ""
echo "  See the site while you edit it (reloads on save):"
echo "    ./scripts/run.sh"
echo ""
echo "End of script '${BASH_SOURCE[0]}'"
