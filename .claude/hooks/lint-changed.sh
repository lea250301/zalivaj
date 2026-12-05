#!/usr/bin/env bash
# PostToolUse hook: po urejanju .js/.vue datoteke v backend/ ali frontend/ zažene eslint --fix nanjo.
f=$(python3 -c 'import sys,json; print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
[ -z "$f" ] && exit 0
case "$f" in
  */backend/*.js|*/frontend/*.js|*/frontend/*.vue) ;;
  *) exit 0 ;;
esac
case "$f" in */backend/*) d=backend ;; *) d=frontend ;; esac
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$root/$d" 2>/dev/null || exit 0
[ -d node_modules ] || exit 0
out=$(npx --no-install eslint --fix "$f" 2>&1) || { echo "$out" >&2; exit 2; }
exit 0
