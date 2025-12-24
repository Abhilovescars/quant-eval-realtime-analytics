Write-Host "============================================"
Write-Host "     QuantEval - Backend + Frontend Runner"
Write-Host "============================================"
Write-Host ""

# Resolve project root
$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path

##########################################
# BACKEND
##########################################

$BackendPath = Join-Path $ROOT "backend"

Write-Host "Starting Backend Server..."
Start-Process powershell -ArgumentList @"
cd "$BackendPath"
if (-not (Test-Path ".venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv .venv
}
Write-Host "Activating environment & installing requirements..."
. .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Write-Host "Starting Uvicorn server..."
uvicorn app:app --reload --host 0.0.0.0 --port 8000
"@


##########################################
# FRONTEND
##########################################

$FrontendPath = Join-Path $ROOT "frontend"

Write-Host ""
Write-Host "Starting Frontend Server..."
Start-Process powershell -ArgumentList @"
cd "$FrontendPath"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..."
    npm install
}
Write-Host "Starting Next.js dev server..."
npx next dev
"@

##########################################
# DONE
##########################################

Write-Host ""
Write-Host "Both backend and frontend have been launched."
Write-Host "Backend running at:  http://localhost:8000"
Write-Host "Frontend running at: http://localhost:3000"
Write-Host ""
Write-Host "Close this window at any time; the sub-windows will continue running."
