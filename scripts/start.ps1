$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

if (!(Test-Path "$backend\.venv\Scripts\python.exe")) {
    throw "Backend environment not found. Run setup.ps1 first."
}

if (!(Test-Path "$frontend\node_modules")) {
    throw "Frontend dependencies not found. Run setup.ps1 first."
}

foreach ($port in @(8000, 5173)) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $port is already in use. Stop the existing server first."
    }
}

Write-Host "Starting backend..." -ForegroundColor Cyan

Start-Process powershell.exe `
    -WorkingDirectory $backend `
    -ArgumentList '-NoExit', '-Command',
    '.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000'

Write-Host "Starting frontend..." -ForegroundColor Cyan

Start-Process powershell.exe `
    -WorkingDirectory $frontend `
    -ArgumentList '-NoExit', '-Command',
    'npm.cmd run dev -- --host localhost --port 5173 --strictPort'

Write-Host ""
Write-Host "Application startup requested." -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173"
Write-Host "Backend:  http://127.0.0.1:8000"
Write-Host "Swagger:  http://127.0.0.1:8000/docs"
Write-Host ""
Write-Host "Check both terminal windows for startup status."