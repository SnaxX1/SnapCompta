@echo off
title SnapCompta Launcher
color 0B
cls

echo.
echo  =============================================
echo    SnapCompta - AI Accounting Platform
echo  =============================================
echo.
echo  Starting services, please wait...
echo.

REM ── Set paths ──────────────────────────────────────────────
set ROOT=%~dp0
set BACKEND=%ROOT%backend
set FRONTEND=%ROOT%frontend
set PYTHON=%BACKEND%\venv\Scripts\python.exe

REM ── Check Python venv ───────────────────────────────────────
if not exist "%PYTHON%" (
    echo  [ERROR] Python venv not found!
    echo  Please run: cd backend ^&^& python -m venv venv ^&^& venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)

REM ── Kill anything on ports 3000 and 8000 ───────────────────
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000 " ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 " ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)

REM ── Start Backend in new window ─────────────────────────────
echo  [1/2] Starting Backend (FastAPI) on http://localhost:8000
start "SnapCompta Backend" cmd /k "color 0A && cd /d "%BACKEND%" && echo  Backend running at http://localhost:8000 && echo  API Docs at http://localhost:8000/docs && echo. && "%PYTHON%" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-exclude venv --reload-exclude uploads --reload-exclude __pycache__"

REM ── Wait 2 seconds then start frontend ─────────────────────
ping -n 3 127.0.0.1 >nul

REM ── Start Frontend in new window ────────────────────────────
echo  [2/2] Starting Frontend (Next.js) on http://localhost:3000
start "SnapCompta Frontend" cmd /k "color 09 && cd /d "%FRONTEND%" && set NODE_OPTIONS=--max-old-space-size=512 && set NEXT_TELEMETRY_DISABLED=1 && echo  Frontend running at http://localhost:3000 && echo  Memory capped at 512MB to prevent lag && echo. && npm run dev"

REM ── Summary ─────────────────────────────────────────────────
echo.
echo  =============================================
echo   Both services are starting!
echo.
echo   Web App  :  http://localhost:3000
echo   Mobile   :  http://localhost:3000/m
echo   API Docs :  http://localhost:8000/docs
echo  =============================================
echo.
echo  Opening browser in 10 seconds...
echo  (Wait for Next.js to finish compiling first)
echo.

ping -n 11 127.0.0.1 >nul
start http://localhost:3000

echo  Done! You can close this window.
pause
