@echo off
setlocal enableextensions
title ORACLE - Start Application

REM ============================================================
REM  ORACLE one-click launcher (Windows)
REM  - Starts the FastAPI backend on http://127.0.0.1:8010
REM  - Starts the React (Vite) frontend on http://localhost:5173
REM  - Opens the website in your default browser
REM ============================================================

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "DB=%TEMP%\oracle_local.db"

echo.
echo  ORACLE starting...
echo  Backend : %BACKEND%
echo  Frontend: %FRONTEND%
echo.

REM --- Start backend in a new window ---
start "ORACLE Backend" cmd /k "cd /d ""%BACKEND%"" && set DATABASE_URL=sqlite+pysqlite:///%DB:\=/% && .venv\Scripts\activate && python -m uvicorn app.main:app --host 127.0.0.1 --port 8010"

REM --- Wait for backend health ---
echo  Waiting for backend to become healthy...
powershell -NoProfile -Command "for($i=0;$i -lt 30;$i++){ try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:8010/api/health' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } } catch {}; Start-Sleep -Milliseconds 700 }; exit 1"

if errorlevel 1 (
  echo  WARNING: Backend did not respond in time. It may still be starting.
)

REM --- Start frontend in a new window ---
start "ORACLE Frontend" cmd /k "cd /d ""%FRONTEND%"" && npm run dev"

REM --- Wait for frontend, then open browser ---
echo  Waiting for frontend...
powershell -NoProfile -Command "for($i=0;$i -lt 40;$i++){ try { $r=Invoke-WebRequest -Uri 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ exit 0 } } catch {}; Start-Sleep -Milliseconds 700 }; exit 1"

start "" "http://localhost:5173/"

echo.
echo  ORACLE is running. Browser opened at http://localhost:5173/
echo  Close the two "ORACLE Backend" / "ORACLE Frontend" windows to stop.
echo.
pause
endlocal