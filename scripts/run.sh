#!/usr/bin/env bash
# Runs the site locally, always containerized, via docker-compose.yml. Nothing here needs the host's own Ruby.
#
#   ./scripts/run.sh            the site as you work on it, http://localhost:4000 (Projects) and
#                               http://localhost:4000/experience.html: rebuilt on every save, the open page reloads by itself
#   ./scripts/run.sh dev
#   ./scripts/run.sh build      the site built once into _site/ (what GitHub Pages would publish), then exits
#
# dev first takes down whatever this project left running, so the server starts clean.

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

MODE="${1:-dev}"
[ "$#" -gt 0 ] && shift

if ! command -v docker &>/dev/null || ! docker compose version &>/dev/null; then
    echo "Docker with the Compose plugin not found. Install it: https://docs.docker.com/get-docker/" >&2
    exit 1
fi

# The container runs as you, so _site/ (build) belongs to you and not to root
export HOST_UID="$(id -u)" HOST_GID="$(id -g)"

case "$MODE" in
    dev)
        docker compose down --remove-orphans
        echo "Starting the site (rebuilt on every save, the page reloads itself): http://localhost:4000"
        exec docker compose up --build site
        ;;
    build)
        docker compose build site
        rm -rf _site
        mkdir -p _site
        # The repo read-only as everywhere else, only _site/ writable
        tty_flag=()
        [ -t 0 ] || tty_flag=(-T)
        docker compose run --rm --no-deps "${tty_flag[@]}" -v "$REPO_DIR/_site:/out" site \
            jekyll build --safe --source /src --destination /out
        echo "Built into _site/"
        ;;
    *)
        echo "Unknown mode '$MODE'. Use dev or build." >&2
        exit 2
        ;;
esac
