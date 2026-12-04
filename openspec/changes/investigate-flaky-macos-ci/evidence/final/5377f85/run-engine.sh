#!/usr/bin/env bash
set -eu
export OPENSPEC_TEST_BROWSER="$1"
logs="$(dirname "$(realpath "$0")")"
result=0
for test in menu guidance; do
  case "$test" in
    menu) name='workflows retain current and new-chat launches with worktrees only for Apply';;
    guidance) name='Project alone shows native skills guidance without per-button warnings';;
  esac
  log="$logs/$OPENSPEC_TEST_BROWSER-$test.log"
  echo "OPENSPEC_TEST_BROWSER=$OPENSPEC_TEST_BROWSER node --test --test-reporter=tap --test-name-pattern='^$name\$' test/panel.test.mjs" > "$log"
  rc=0
  node --test --test-reporter=tap --test-name-pattern="^$name\$" test/panel.test.mjs >> "$log" 2>&1 || rc=$?
  echo "Test command exit: $rc" >> "$log"
  cat "$log"
  if ((rc)); then result=$rc; fi
done
exit "$result"
