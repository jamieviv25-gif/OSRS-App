#!/bin/sh
# Rebuilds the wiki reference runner. Needs the wiki calculator source in /tmp/wdps:
#   git clone --depth 1 https://github.com/weirdgloop/osrs-dps-calc /tmp/wdps
#   cd /tmp/wdps && sed -i 's#"patch:recharts@npm%3A2.10.3[^"]*"#"2.10.3"#' package.json && npm install --ignore-scripts --legacy-peer-deps && npm i --no-save esbuild
set -e
D=$(dirname "$0")
mkdir -p /tmp/wdps/src/tests/ref && cp "$D/runner.ts" /tmp/wdps/src/tests/ref/runner.ts
cd /tmp/wdps && npx esbuild src/tests/ref/runner.ts --bundle --platform=node --alias:@=./src --loader:.png=empty --loader:.webp=empty --loader:.svg=empty --log-level=warning --outfile=/tmp/wdps/ref.js
echo built /tmp/wdps/ref.js
