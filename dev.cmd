@echo off
chcp 65001 >nul
cd /d "%~dp0"
set ASTRO_TELEMETRY_DISABLED=1
echo dev server (hot reload) on http://localhost:4321
node "node_modules\astro\bin\astro.mjs" dev --host 0.0.0.0 --port 4321
pause
