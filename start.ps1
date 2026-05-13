# ============================================================
#   SnapCompta — Optimized Startup Script
#   Launches: FastAPI backend + Next.js frontend
#   Run from:  c:\Users\hamdi\Desktop\SnapCompta\
#   Usage:     Right-click > Run with PowerShell
#              OR in terminal: .\start.ps1
# ============================================================

$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Definition
$BACKEND = Join-Path $ROOT "backend"
$FRONTEND = Join-Path $ROOT "frontend"

function Write-Banner {
    Clear-Host
    Write-Host ""
    Write-Host "  ███████╗███╗   ██╗ █████╗ ██████╗  ██████╗ ██████╗ ███╗   ███╗██████╗ ████████╗ █████╗ " -ForegroundColor Cyan
    Write-Host "  ██╔════╝████╗  ██║██╔══██╗██╔══██╗██╔════╝██╔═══██╗████╗ ████║██╔══██╗╚══██╔══╝██╔══██╗" -ForegroundColor Cyan
    Write-Host "  ███████╗██╔██╗ ██║███████║██████╔╝██║     ██║   ██║██╔████╔██║██████╔╝   ██║   ███████║" -ForegroundColor Cyan
    Write-Host "  ╚════██║██║╚██╗██║██╔══██║██╔═══╝ ██║     ██║   ██║██║╚██╔╝██║██╔═══╝    ██║   ██╔══██║" -ForegroundColor Cyan
    Write-Host "  ███████║██║ ╚████║██║  ██║██║     ╚██████╗╚██████╔╝██║ ╚═╝ ██║██║        ██║   ██║  ██║" -ForegroundColor Cyan
    Write-Host "  ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝      ╚═════╝ ╚═════╝ ╚═╝     ╚═╝╚═╝        ╚═╝   ╚═╝  ╚═╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  AI-Powered Tunisian Accounting Platform" -ForegroundColor DarkCyan
    Write-Host "  ─────────────────────────────────────────────" -ForegroundColor DarkGray
    Write-Host ""
}

Write-Banner

# ── 1. Check prerequisites ───────────────────────────────────
Write-Host "  [1/3] Checking environment..." -ForegroundColor Yellow

$pythonExe = Join-Path $BACKEND "venv\Scripts\python.exe"
if (-not (Test-Path $pythonExe)) {
    Write-Host "  [ERROR] Python venv not found at: $pythonExe" -ForegroundColor Red
    Write-Host "          Run: cd backend && python -m venv venv && venv\Scripts\pip install -r requirements.txt" -ForegroundColor DarkRed
    Read-Host "  Press ENTER to exit"
    exit 1
}

if (-not (Test-Path $FRONTEND\node_modules)) {
    Write-Host "  [WARN] node_modules not found. Running npm install..." -ForegroundColor Yellow
    Set-Location $FRONTEND
    npm install --silent
    Set-Location $ROOT
}

Write-Host "  [OK] Environment checks passed." -ForegroundColor Green
Write-Host ""

# ── 2. Kill stale processes on ports 3000 and 8000 ──────────
Write-Host "  [2/3] Freeing ports 3000 and 8000..." -ForegroundColor Yellow

foreach ($port in @(3000, 8000)) {
    $pid = (netstat -ano | Select-String ":$port " | Where-Object { $_ -match "LISTENING" } | ForEach-Object { ($_ -split "\s+")[-1] } | Select-Object -First 1)
    if ($pid -and $pid -match "^\d+$") {
        try {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "  [OK] Killed stale process on port $port (PID $pid)" -ForegroundColor Green
        } catch {}
    }
}

Write-Host ""

# ── 3. Launch Backend ────────────────────────────────────────
Write-Host "  [3/3] Starting services..." -ForegroundColor Yellow
Write-Host ""

Write-Host "  → Backend  : http://localhost:8000" -ForegroundColor DarkGreen
Write-Host "    Docs     : http://localhost:8000/docs" -ForegroundColor DarkGray

$backendCmd = @"
& '$pythonExe' -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-exclude venv --reload-exclude uploads --reload-exclude __pycache__
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$host.UI.RawUI.WindowTitle = 'SnapCompta — Backend (FastAPI :8000)';
    `$host.UI.RawUI.BackgroundColor = 'Black';
    Set-Location '$BACKEND';
    Write-Host '  Backend starting on http://localhost:8000' -ForegroundColor Green;
    Write-Host '  Docs at http://localhost:8000/docs' -ForegroundColor DarkGray;
    Write-Host '';
    $backendCmd
" -WindowStyle Normal

Start-Sleep -Seconds 2

# ── 4. Launch Frontend ───────────────────────────────────────
Write-Host "  → Frontend : http://localhost:3000" -ForegroundColor DarkCyan
Write-Host "    Mobile   : http://localhost:3000/m" -ForegroundColor DarkGray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$host.UI.RawUI.WindowTitle = 'SnapCompta — Frontend (Next.js :3000)';
    `$host.UI.RawUI.BackgroundColor = 'DarkBlue';
    Set-Location '$FRONTEND';
    `$env:NODE_OPTIONS = '--max-old-space-size=512';
    `$env:NEXT_TELEMETRY_DISABLED = '1';
    Write-Host '  Frontend starting on http://localhost:3000' -ForegroundColor Cyan;
    Write-Host '  Memory capped at 512 MB to prevent lag' -ForegroundColor DarkGray;
    Write-Host '';
    npm run dev
" -WindowStyle Normal

# ── 5. Summary ───────────────────────────────────────────────
Write-Host "  ─────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  ✅  Both services are starting in separate windows." -ForegroundColor Green
Write-Host ""
Write-Host "  Web App   →  http://localhost:3000" -ForegroundColor White
Write-Host "  Mobile    →  http://localhost:3000/m" -ForegroundColor White
Write-Host "  API Docs  →  http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "  TIP: Wait ~10 seconds for Next.js to compile on first launch." -ForegroundColor DarkYellow
Write-Host ""

# Open browser after short delay
Start-Sleep -Seconds 5
Start-Process "http://localhost:3000"

Write-Host "  Browser opened. You can close this window." -ForegroundColor DarkGray
Write-Host ""
