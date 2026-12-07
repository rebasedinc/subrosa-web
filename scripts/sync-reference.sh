#!/usr/bin/env bash
# Refresh only the files owned by the released CLI.
set -eu
sr=${1:?Pass the path to the verified sr executable}
reference='content/docs/(docs)/reference'
staged=$(mktemp -d)
trap 'rm -rf -- "$staged"' EXIT
for topic in commands codes configuration environment manifest-keys; do
  "$sr" debug reference --site "$staged" "$topic"
done
for topic in commands codes; do
  test -s "$staged/$topic/index.mdx"
  test -s "$staged/$topic/meta.json"
done
for topic in configuration environment manifest-keys; do
  test -s "$staged/$topic.mdx"
done
for topic in commands codes; do
  rsync -a --delete "$staged/$topic/" "$reference/$topic/"
done
for topic in configuration environment manifest-keys; do
  cp "$staged/$topic.mdx" "$reference/$topic.mdx"
done
