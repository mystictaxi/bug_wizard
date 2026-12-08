#!/usr/bin/env python3
"""PreToolUse hook: index.html and nes.html are built from src/ by build.py; block direct edits to them."""
import json, os, sys
try:
    path = json.load(sys.stdin).get("tool_input", {}).get("file_path", "")
except Exception:
    sys.exit(0)
if os.path.basename(path) in ("index.html", "nes.html") and os.path.dirname(os.path.abspath(path)) == os.environ.get("CLAUDE_PROJECT_DIR", os.path.dirname(os.path.abspath(path))):
    print("index.html is built from src/ (python3 build.py). Edit the file under src/ instead: find it in MAP.md.", file=sys.stderr)
    sys.exit(2)
