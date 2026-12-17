#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${ROOT_DIR}/release"
STAGE_DIR="${OUT_DIR}/HomeMediaServer"
ZIP_PATH="${OUT_DIR}/HomeMediaServer-windows.zip"

if [ ! -f "${ROOT_DIR}/web/dist/index.html" ]; then
  echo "Building web UI..."
  (cd "${ROOT_DIR}/web" && npm run build)
fi

rm -rf "${STAGE_DIR}" "${ZIP_PATH}"
mkdir -p "${STAGE_DIR}/server/windows" "${STAGE_DIR}/web-dist" "${STAGE_DIR}/docs"

cp -r "${ROOT_DIR}/web/dist/." "${STAGE_DIR}/web-dist/"
cp -r "${ROOT_DIR}/server/windows/." "${STAGE_DIR}/server/windows/"
cp -r "${ROOT_DIR}/docs/." "${STAGE_DIR}/docs/"
cp "${ROOT_DIR}/README.md" "${STAGE_DIR}/README.md"

cat > "${STAGE_DIR}/Install-HomeMediaServer.bat" << 'EOF'
@echo off
title HomeMediaServer Setup
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server\windows\install-server.ps1"
if errorlevel 1 pause
EOF

cat > "${STAGE_DIR}/Start-HomeMediaServer.bat" << 'EOF'
@echo off
title HomeMediaServer Web UI
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server\windows\start-web-ui.ps1"
pause
EOF

(cd "${OUT_DIR}" && zip -rq "${ZIP_PATH}" HomeMediaServer)
echo "Packaged: ${ZIP_PATH}"
