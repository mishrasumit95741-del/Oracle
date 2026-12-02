@echo off
setlocal enableextensions
chcp 65001 >nul
title ORACLE - Startup Launcher

REM ============================================================
REM  ORACLE One-Click Startup Launcher (Windows 11)
REM ============================================================

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "PIDFILE=%TEMP%\oracle_pids.txt"
set "LOGDIR=%TEMP%\oracle_logs"

if exist "%PIDFILE%" del "%PIDFILE%" 2>nul
if not exist "%LOGDIR%" mkdir "%LOGDIR%"

echo.
echo  ========================================================
echo    ORACLE - Predictive Intelligence Platform
echo    One-Click Startup Launcher
echo  ========================================================
echo.

REM ============================================================
REM  STEP 0: Check prerequisites
REM ============================================================
echo  [0/5] Checking prerequisites...

where python >nul 2>&1
if errorlevel 1 (
    echo.
    echo  ERROR: Python is not installed or not in PATH.
    echo         Install Python 3.11+ from https://python.org
    pause
    exit /b 1
)
echo       Python found.

where node >nul 2>&1
if errorlevel 1 (
    echo.
    echo  ERROR: Node.js is not installed or not in PATH.
    echo         Install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)
echo       Node.js found.

where npm >nul 2>&1
if errorlevel 1 (
    echo.
    echo  ERROR: npm is not installed or not in PATH.
    pause
    exit /b 1
)
echo       npm found.
echo       Prerequisites OK.

REM ============================================================
REM  STEP 1: Check if services are already running
REM ============================================================
echo.
echo  [1/5] Checking for existing ORACLE services...

powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8010/api/health' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo       Backend on port 8010 is already running.
    set "BACKEND_RUNNING=1"
) else (
    echo       Backend on port 8010 is not running.
    set "BACKEND_RUNNING=0"
)

powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo       Frontend on port 5173 is already running.
    set "FRONTEND_RUNNING=1"
) else (
    echo       Frontend on port 5173 is not running.
    set "FRONTEND_RUNNING=0"
)

REM ============================================================
REM  STEP 2: Start Backend (FastAPI)
REM ============================================================
if "%BACKEND_RUNNING%"=="0" (
    echo.
    echo  [2/5] Starting ORACLE Backend on port 8010...

    if not exist "%BACKEND%\app\main.py" (
        echo.
        echo  ERROR: Backend entry point not found.
        pause
        exit /b 1
    )

    if not exist "%BACKEND%\.venv\Scripts\activate.bat" (
        echo       Creating Python virtual environment first-time setup
        cd /d "%BACKEND%"
        "%BACKEND%\.venv\Scripts\python.exe" -m venv .venv >nul 2>&1
        if errorlevel 1 (
            echo       WARNING: Could not create venv. Using system Python.
        ) else (
            echo       Virtual environment created.
        )
    )

    if exist "%BACKEND%\.venv\Scripts\pip.exe" (
        echo       Installing backend dependencies...
        "%BACKEND%\.venv\Scripts\pip.exe" install -r "%BACKEND%\requirements.txt" >nul 2>&1
        echo       Backend dependencies ready.
    )

    echo @echo off > "%TEMP%\oracle_start_backend.cmd"
    echo cd /d "%BACKEND%" >> "%TEMP%\oracle_start_backend.cmd"
    echo set DATABASE_URL=sqlite+pysqlite:///./oracle_local.db >> "%TEMP%\oracle_start_backend.cmd"
    echo "%BACKEND%\.venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8010 >> "%TEMP%\oracle_start_backend.cmd"
    echo pause >> "%TEMP%\oracle_start_backend.cmd"

    start "ORACLE Backend" cmd /k "%TEMP%\oracle_start_backend.cmd"

    powershell -NoProfile -Command "Get-Process -Name python -ErrorAction SilentlyContinue | Select-Object -First 1 Id | ForEach-Object { Add-Content -Path '%PIDFILE%' -Value ('backend:' + $_.Id) }" >nul 2>&1
    echo       Backend startup initiated.
) else (
    echo.
    echo  [2/5] Backend already running - skipping.
)

REM ============================================================
REM  STEP 3: Check worker
REM ============================================================
echo.
echo  [3/5] Checking for worker services...

if exist "%ROOT%worker\oracle_worker\main.py" (
    for %%F in ("%ROOT%worker\oracle_worker\main.py") do set "WORKER_SIZE=%%~zF"
    if "%WORKER_SIZE%"=="0" (
        echo       Worker is a stub no implementation. Skipping.
        echo       NOTE: Background job processing is not available.
        set "WORKER_RUNNING=0"
    ) else (
        echo       Starting worker...
        echo @echo off > "%TEMP%\oracle_start_worker.cmd"
        echo cd /d "%ROOT%worker" >> "%TEMP%\oracle_start_worker.cmd"
        echo python -m oracle_worker.main >> "%TEMP%\oracle_start_worker.cmd"
        echo pause >> "%TEMP%\oracle_start_worker.cmd"
        start "ORACLE Worker" cmd /k "%TEMP%\oracle_start_worker.cmd"
        set "WORKER_RUNNING=1"
    )
) else (
    echo       Worker not found. Skipping.
    set "WORKER_RUNNING=0"
)

REM ============================================================
REM  STEP 4: Start Frontend (React + Vite)
REM ============================================================
if "%FRONTEND_RUNNING%"=="0" (
    echo.
    echo  [4/5] Starting ORACLE Frontend on port 5173...

    if not exist "%FRONTEND%\package.json" (
        echo.
        echo  ERROR: Frontend package.json not found.
        pause
        exit /b 1
    )

    if not exist "%FRONTEND%\node_modules\.bin\vite.cmd" (
        echo.
        echo  ERROR: Frontend dependencies not installed.
        echo         Run: cd %FRONTEND% && npm install
        pause
        exit /b 1
    )

    findstr /i "VITE_DEMO_MODE=true" "%FRONTEND%\.env" >nul 2>&1
    if errorlevel 1 (
        echo       WARNING: VITE_DEMO_MODE not set to true in frontend/.env
    ) else (
        echo       Demo mode enabled VITE_DEMO_MODE equals true.
    )

    echo @echo off > "%TEMP%\oracle_start_frontend.cmd"
    echo cd /d "%FRONTEND%" >> "%TEMP%\oracle_start_frontend.cmd"
    echo npm run dev >> "%TEMP%\oracle_start_frontend.cmd"
    echo pause >> "%TEMP%\oracle_start_frontend.cmd"

    start "ORACLE Frontend" cmd /k "%TEMP%\oracle_start_frontend.cmd"

    powershell -NoProfile -Command "Get-Process -Name node -ErrorAction SilentlyContinue | Select-Object -First 1 Id | ForEach-Object { Add-Content -Path '%PIDFILE%' -Value ('frontend:' + $_.Id) }" >nul 2>&1
    echo       Frontend startup initiated.
) else (
    echo.
    echo  [4/5] Frontend already running - skipping.
)

REM ============================================================
REM  STEP 5: Wait for readiness
REM ============================================================
echo.
echo  [5/5] Waiting for services to become healthy...

if "%BACKEND_RUNNING%"=="0" (
    echo       Waiting for backend port 8010...
    powershell -NoProfile -Command "for($i=0;$i -lt 45;$i++){ try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8010/api/health' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } } catch {}; Start-Sleep -Milliseconds 700 }; exit 1" >nul 2>&1
    if not errorlevel 1 (
        echo       Backend is healthy.
    ) else (
        echo       WARNING: Backend not responding within 30 seconds.
    )
) else (
    echo       Backend already healthy.
)

if "%FRONTEND_RUNNING%"=="0" (
    echo       Waiting for frontend port 5173...
    powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){ try { $r=Invoke-WebRequest -Uri 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } } catch {}; Start-Sleep -Milliseconds 700 }; exit 1" >nul 2>&1
    if not errorlevel 1 (
        echo       Frontend is healthy.
    ) else (
        echo       WARNING: Frontend not responding within 40 seconds.
    )
) else (
    echo       Frontend already healthy.
)

REM ============================================================
REM  Open browser
REM ============================================================
echo.
echo  Opening ORACLE in your default browser...
start "" "http://localhost:5173/"

echo.
echo  ========================================================
echo    ORACLE is running!
echo  ========================================================
echo       Backend  : http://127.0.0.1:8010  API docs slash docs
echo       Frontend : http://localhost:5173
echo       Demo mode: ON VITE_DEMO_MODE equals true
echo  ========================================================
echo.
echo  Keep the terminal windows open. To stop, run STOP_ORACLE.bat.
echo.
pause
endlocal
