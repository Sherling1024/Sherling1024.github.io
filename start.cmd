@echo off
chcp 65001 >nul
cd /d "%~dp0"
set ASTRO_TELEMETRY_DISABLED=1

echo ============================================
echo   Sherling's website  -  local preview
echo ============================================
echo.
echo [1/2] building ...
call npm run build
if errorlevel 1 (
  echo.
  echo BUILD FAILED. See the log above.
  pause
  exit /b 1
)
echo.
echo [2/2] starting server ...
echo.
echo   This PC   : http://localhost:4321
echo   Styles    : http://localhost:4321/compare/
echo   LAN       : http://YOUR-IP:4321   (run ipconfig to find it)
echo.
echo Close this window to stop the server.
echo.
node "node_modules\astro\bin\astro.mjs" preview --host 0.0.0.0 --port 4321
pause
