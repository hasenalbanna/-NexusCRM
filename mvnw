#!/usr/bin/env sh

set -eu

script_dir="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"

if command -v pwsh >/dev/null 2>&1; then
  exec pwsh -NoProfile -ExecutionPolicy Bypass -File "$script_dir/.mvn/wrapper/mvnw.ps1" "$@"
fi

if command -v powershell >/dev/null 2>&1; then
  exec powershell -NoProfile -ExecutionPolicy Bypass -File "$script_dir/.mvn/wrapper/mvnw.ps1" "$@"
fi

echo "PowerShell is required to run this Maven wrapper on this platform." >&2
exit 1