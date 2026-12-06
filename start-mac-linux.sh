#!/bin/sh
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then exec python3 serve.py "$@"; fi
if command -v python >/dev/null 2>&1; then exec python serve.py "$@"; fi
if command -v node >/dev/null 2>&1; then (sleep 1; (xdg-open http://localhost:8080 || open http://localhost:8080) >/dev/null 2>&1) & exec node server.js; fi
echo "Instala Python 3 o Node.js, o abre index.html directamente (sin cache offline)."
