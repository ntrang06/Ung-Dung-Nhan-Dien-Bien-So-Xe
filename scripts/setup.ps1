$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

function Check-Result {
    if ($LASTEXITCODE -ne 0) {
        throw "Setup failed. Please check the error above."
    }
}

Set-Location $root

Write-Host "Checking development environment..." -ForegroundColor Cyan

py -3.10 --version
Check-Result

node --version
Check-Result

npm.cmd --version
Check-Result

$nodeMajor = [int]((node --version).TrimStart("v").Split(".")[0])

if ($nodeMajor -ne 26) {
    throw "Node.js 26.x is required."
}

Write-Host "Setting up backend..." -ForegroundColor Cyan

Set-Location "$root\backend"

if (!(Test-Path ".venv\Scripts\python.exe")) {
    py -3.10 -m venv .venv
    Check-Result
}

.\.venv\Scripts\python.exe -m pip install --upgrade pip
Check-Result

.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
Check-Result

if (Test-Path "requirements-ai.txt") {
    Write-Host "Installing AI dependencies..." -ForegroundColor Cyan

    .\.venv\Scripts\python.exe -m pip install -r requirements-ai.txt
    Check-Result
}

Write-Host "Setting up frontend..." -ForegroundColor Cyan

Set-Location "$root\frontend"

npm.cmd ci
Check-Result

Set-Location $root

Write-Host "Setting up environment files..." -ForegroundColor Cyan

if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
}

if (!(Test-Path "frontend\.env")) {
    Copy-Item "frontend\.env.example" "frontend\.env"
}

Write-Host ""
Write-Host "Setup completed successfully." -ForegroundColor Green
Write-Host "Python: 3.10.x"
Write-Host "Node.js: 26.x"
Write-Host "Run scripts/start.ps1 to start the application."