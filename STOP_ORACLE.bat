@echo off
setlocal enableextensions enabledelayedexpansion
chcp 65001 >nul
title ORACLE - Stop Launcher

REM ============================================================
REM  ORACLE One-Click Shutdown Launcher (Windows 11)
REM  Safely stops ORACLE backend, worker, and frontend services.
REM ============================================================

set "ROOT=%~dp0"
set "PIDFILE=%TEMP%\oracle_pids.txt"

echo.
echo  ========================================================
echo    ORACLE - Shutdown Launcher
echo  ========================================================
echo.

REM --- Method 1: Stop by tracked PIDs ---
set "STOPPED_ANY=0"

if exist "%PIDFILE%" (
    echo  Reading tracked service PIDs...
    for /f "usebackq tokens=1,2 delims=:" %%a in ("%PIDFILE%") do (
        set "svc=%%a"
        set "pid=%%b"
        if defined pid (
            echo       Stopping %%svc (PID %%pid%)...
            taskkill /PID %%pid /F >nul 2>&1
            if not errorlevel 1 (
                echo         %%svc stopped.
                set "STOPPED_ANY=1"
            ) else (
                echo         %%svc (PID %%pid%) not found or already stopped.
            )
        )
    )
    del "%PIDFILE%" 2>nul
) else (
    echo  No PID tracking file found. Will use port-based detection.
)

REM --- Method 2: Port-based detection for any remaining ORACLE processes ---
echo.
echo  Scanning for ORACLE-related processes on known ports...

REM Backend: python process running uvicorn on port 8010
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8010/api/health' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo       Backend still responding on port 8010. Attempting to stop...
    powershell -NoProfile -Command "Get-Process -Name python -ErrorAction SilentlyContinue | Where-Object { $_.Modules.ModuleName -like '*uvicorn*' -or $_.Path -like '*uvicorn*' } | Stop-Process -Force -ErrorAction SilentlyContinue" >nul 2>&1
    if not errorlevel 1 (
        echo         Backend stopped.
        set "STOPPED_ANY=1"
    ) else (
        echo         Could not stop backend automatically. Close the 'ORACLE Backend' window manually.
    )
) else (
    echo       Backend not running on port 8010.
)

REM Frontend: node process running vite on port 5173
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
    echo       Frontend still responding on port 5173. Attempting to stop...
    powershell -NoProfile -Command "Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $_.Modules.ModuleName -like '*vite*' -or $_.Path -like '*vite*' } | Stop-Process -Force -ErrorAction SilentlyContinue" >nul 2>&1
    if not errorlevel 1 (
        echo         Frontend stopped.
        set "STOPPED_ANY=1"
    ) else (
        echo         Could not stop frontend automatically. Close the 'ORACLE Frontend' window manually.
    )
) else (
    echo       Frontend not running on port 5173.
)

REM --- Summary ---
echo.
if "%STOPPED_ANY%"=="1" (
    echo  ORACLE services have been stopped.
) else (
    echo  No ORACLE services were found running.
)
echo.
echo  Note: Unrelated Python, Node.js, or other applications were not touched.
echo.
pause
endlocal
