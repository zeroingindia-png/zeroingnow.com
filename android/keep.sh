#!/usr/bin/env bash
# Puts the unsigned builds and the test pictures on the android-build branch, replacing the last ones.
set -euo pipefail
rm -rf /tmp/side; mkdir -p /tmp/side; cp "$1"/* /tmp/side/; rm -f /tmp/side/*debug*
cd /tmp/side; git init -q; git config user.name "Zeroing build"; git config user.email "actions@users.noreply.github.com"; git checkout -q -b android-build; git add -A; git commit -qm "Apps built from ${GITHUB_SHA::7}" --allow-empty
git push -qf "https://x-access-token:$2@github.com/$GITHUB_REPOSITORY" android-build
