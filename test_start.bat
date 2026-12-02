@echo off
setlocal enableextensions
title ORACLE - Startup Test

echo  ========================================================
echo    ORACLE Startup Test
echo  ========================================================
echo.

echo  [0] Checking prerequisites...
where python >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Python not found
    pause
    exit /b 1
)
echo  Python found.

where node >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Node.js not found
    pause
    exit /b 1
)
echo  Node.js found.

echo  Prerequisites OK.
echo.

echo  [1] Checking existing services...
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8010/api/health' -UseBasicParsing -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo  Backend already running.
    set "BACKEND_RUNNING=1"
) else (
    echo  Backend not running.
    set "BACKEND_RUNNING=0"
)

echo  BACKEND_RUNNING=%BACKEND_RUNNING%
echo.

echo  [2] Writing helper script...
echo @echo off > "%TEMP%\test_backend.cmd"
echo cd /d "D:\Oracle\backend" >> "%TEMP%\test_backend.cmd"
echo python -m uvicorn app.main:app --host 127.0.0.1 --port 8010 >> "%TEMP%\test_backend.cmd"
echo pause >> "%TEMP%\test_backend.cmd"
echo  Helper written.

echo  [3] Starting backend...
start "ORACLE Backend" cmd /k "%TEMP%\test_backend.cmd"
echo  Backend started.

echo.
echo  Done. Press any key to exit.
pause >nul
endlocal
