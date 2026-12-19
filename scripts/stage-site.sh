#!/bin/sh
# Copy the files that belong on the live board. data.good.json in the
# deployment is a copy of the data.json that just passed the check.
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
out="$root/_site"
rm -rf "$out"
mkdir -p "$out/img"
cp "$root/index.html" "$root/app.js" "$root/validate.js" "$root/style.css" "$root/robots.txt" "$root/_headers" "$out/"
cp "$root/data.json" "$out/data.json"
cp "$root/data.json" "$out/data.good.json"
cp -R "$root/img/." "$out/img/"
if grep -R -n -E 'raw\.githubusercontent\.com|github\.io/tvpricing' "$out" --include='*.js' --include='*.html' --include='*.css' --include='*.json'; then
  echo "Staged site still points at a public GitHub price URL." >&2
  exit 1
fi
node "$root/scripts/validate-data.js" "$out/data.json" "$out/data.good.json"
echo "Staged site is ready in _site"
