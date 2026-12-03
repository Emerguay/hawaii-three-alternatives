#!/bin/sh
# Abre el visor en local (macOS / Linux).
cd "$(dirname "$0")" || exit 1
python3 servidor-local.py 8123
