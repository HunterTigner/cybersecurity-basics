#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if command -v xfce4-terminal >/dev/null 2>&1; then
  xfce4-terminal \
    --title="Input server" \
    --working-directory="$project_root" \
    --hold \
    --command="npm run start:input"
  xfce4-terminal \
    --title="Output receiver" \
    --working-directory="$project_root" \
    --hold \
    --command="npm run start:output"
elif command -v gnome-terminal >/dev/null 2>&1; then
  gnome-terminal \
    --title="Input server" \
    --working-directory="$project_root" \
    -- bash -lc 'npm run start:input; exec bash'
  gnome-terminal \
    --title="Output receiver" \
    --working-directory="$project_root" \
    -- bash -lc 'npm run start:output; exec bash'
elif command -v konsole >/dev/null 2>&1; then
  konsole --new-window --workdir "$project_root" --hold -e npm run start:input
  konsole --new-window --workdir "$project_root" --hold -e npm run start:output
elif command -v xterm >/dev/null 2>&1; then
  xterm -hold -T "Input server" -e bash -lc \
    'cd -- "$1" && npm run start:input; exec bash' start.sh "$project_root"
  xterm -hold -T "Output receiver" -e bash -lc \
    'cd -- "$1" && npm run start:output; exec bash' start.sh "$project_root"
else
  printf '%s\n' "No supported terminal emulator found (XFCE, GNOME, Konsole, or xterm)." >&2
  exit 1
fi
