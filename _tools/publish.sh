#!/usr/bin/env bash
# Pushes main, then waits until GitHub Pages serves every changed site file. Run from anywhere: bash _tools/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin
[ -z "$(git status --porcelain -- today tcs sync.js index.html _tools)" ] || { echo "Uncommitted changes in the site files. Commit first."; exit 1; }
base=$(git rev-parse origin/main)
git merge-base --is-ancestor "$base" HEAD || { echo "origin/main has commits this copy doesn't. Pull first."; exit 1; }
[ "$base" != "$(git rev-parse HEAD)" ] || { echo "Nothing to publish."; exit 0; }
# Pages serves these as they are; _ and . folders and .md files are not served as-is, so they're not compared.
files=$(git diff --name-only --diff-filter=AM "$base" HEAD | grep -v '^[_.]\|\.md$' || true)
git push origin HEAD:main
for i in $(seq 1 60); do
  left=0; for f in $files; do curl -s "https://kuruin.github.io/$f?c=$RANDOM$i" | tr -d '\r' | cmp -s - <(git show "HEAD:$f" | tr -d '\r') || left=$((left+1)); done
  [ "$left" = 0 ] && { echo "Live: all $(echo $files | wc -w) changed files match."; exit 0; }
  sleep 5
done
echo "Not live after 5 minutes. Check https://github.com/Kuruin/Kuruin.github.io/actions"; exit 1
