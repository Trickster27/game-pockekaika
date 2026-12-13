#!/usr/bin/env bash
# Сборка 3D-моделей: установленный Blender (BLENDER=/путь или blender в PATH) или Blender-модуль bpy.
# Пример: bash tools/models/build.sh --only knight,elf
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ -n "${BLENDER:-}" ] || command -v blender >/dev/null 2>&1; then
  exec "${BLENDER:-blender}" -b -P art/blender/build_all.py -- "$@"
fi
for py in "${BPY_PYTHON:-}" .venv-bpy/bin/python /opt/bpyenv/bin/python; do
  if [ -n "$py" ] && [ -x "$py" ] && "$py" -c 'import bpy' 2>/dev/null; then
    exec "$py" art/blender/build_all.py "$@"
  fi
done
echo "Blender не найден. Установите Blender 4.2+ (blender.org) или модуль: python3.13 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy" >&2
exit 1
