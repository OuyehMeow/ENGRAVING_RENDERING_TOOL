@echo off
setlocal
title Engraving Plotter Studio - Local Server

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js 18+ is required to run the local studio server.
  echo Download LTS from: https://nodejs.org/
  pause
  exit /b 1
)

if "%PORT%"=="" set PORT=8000
if "%ENGRAVING_DATA_DIR%"=="" (
  if exist "..\04_Output" (
    set "ENGRAVING_DATA_DIR=..\04_Output"
  ) else (
    set "ENGRAVING_DATA_DIR=%USERPROFILE%\pen_ink_references"
  )
)

echo ============================================================
echo   Engraving Plotter Studio (Mono / CMYK / Spot-Color SVG)
echo   Local URL : http://localhost:%PORT%
echo   DATA_ROOT : %ENGRAVING_DATA_DIR%
echo   Press Ctrl+C in this window to stop the server.
echo ============================================================
echo.

start "" cmd /c "timeout /t 1 /nobreak >nul && start http://localhost:%PORT%"
node server\server.mjs
pause
