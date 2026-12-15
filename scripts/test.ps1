$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

function Check-Result {
    if ($LASTEXITCODE -ne 0) {
        throw "A test failed. Please check the error above."
    }
}

Set-Location "$root\backend"

Write-Host ""
Write-Host "Checking Python syntax..." -ForegroundColor Cyan

.\.venv\Scripts\python.exe -m compileall app
Check-Result

Write-Host ""
Write-Host "Running Ruff lint..." -ForegroundColor Cyan

.\.venv\Scripts\python.exe -m ruff check app tests
Check-Result

Write-Host ""
Write-Host "Running backend tests..." -ForegroundColor Cyan

.\.venv\Scripts\python.exe -m pytest tests -v --ignore=tests/ai --cov=app --cov-report=term-missing
Check-Result

if (Test-Path "requirements-ai.txt") {
    Write-Host ""
    Write-Host "Running AI tests..." -ForegroundColor Cyan

    .\.venv\Scripts\python.exe -m pytest tests/ai -v
    Check-Result
}
else {
    Write-Host "AI functional tests are not enabled yet." -ForegroundColor Yellow
}

Set-Location "$root\frontend"

Write-Host ""
Write-Host "Running frontend lint..." -ForegroundColor Cyan

npm.cmd run lint
Check-Result

Write-Host ""
Write-Host "Building frontend..." -ForegroundColor Cyan

npm.cmd run build
Check-Result

Set-Location $root

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "All local checks passed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green