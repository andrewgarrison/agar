#!/usr/bin/env bash
# Lints the one file Claude just wrote, so a rule broken while writing is fixed
# straight away instead of in a round of rework at the end. Exit 2 hands the
# errors back to Claude.
f=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')
case "$f" in
  *.ts | *.tsx) ;;
  *) exit 0 ;;
esac
case "$f" in
  */seed/* | */node_modules/* | */dist/*) exit 0 ;;
esac
[ -f "$f" ] || exit 0
cd "$(git -C "$(dirname "$f")" rev-parse --show-toplevel)" || exit 0
out=$(bun lint --no-script --type-aware "$f" 2>&1)
if echo "$out" | grep -qE '(error|warning)( |\[)'; then
  echo "$out" >&2
  exit 2
fi
exit 0
