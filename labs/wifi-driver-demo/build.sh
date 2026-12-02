#!/usr/bin/env bash

set -euo pipefail

mkdir -p logs

echo "[BUILD] Start"
make -j4 2>&1 | tee logs/build.log
echo "[BUILD] Success"

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git rev-parse HEAD > logs/version.txt
fi

