#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
docker compose config -q
# Use a disposable dependency directory while the current server is running.
# This one-off installer publishes no ports.
docker compose run --rm --no-deps -v /app/node_modules storybook sh -ec '
  npm ci --no-fund --no-audit
  if ! grep -q "@storybook/addon-vitest" .storybook/main.ts; then
    npx --yes storybook@10.6.9 add @storybook/addon-vitest
  fi
  if ! grep -q "@chromatic-com/storybook" .storybook/main.ts; then
    npx --yes storybook@10.6.9 add @chromatic-com/storybook
  fi
  version=$(node -p "require(\"./node_modules/vitest/package.json\").version")
  npm install --save-dev --no-fund --no-audit "@vitest/coverage-v8@$version"
  grep -q "@storybook/addon-vitest" .storybook/main.ts
  grep -q "@chromatic-com/storybook" .storybook/main.ts
'
docker compose up -d --no-deps --force-recreate --wait --wait-timeout 660 storybook || {
  docker compose logs --tail 80 storybook
  exit 1
}
url='http://localhost:6006/?path=/story/components-button--primary'
printf 'Storybook is ready at %s\n' "$url"
if command -v open >/dev/null 2>&1 && [ "$(uname)" = Darwin ]; then
  open "$url"
fi
