# UPI Fraud Detection - PowerShell Setup Script
# This script helps set up the entire project

Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         UPI FRAUD DETECTION - SETUP SCRIPT                 ║" -ForegroundColor Cyan
Write-Host "║                  PowerShell Edition                        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Check Node.js
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
$nodeVersion = & { node --version } 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Then run this script again.`n" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit
}

# Check npm
Write-Host "`nChecking npm installation..." -ForegroundColor Yellow
$npmVersion = & { npm --version } 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ npm found: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ npm not found!" -ForegroundColor Red
    exit
}

# Navigate to backend and install dependencies
Write-Host "`nInstalling backend dependencies..." -ForegroundColor Yellow
$backendPath = Join-Path $PSScriptRoot "backend"
Set-Location $backendPath

if (Test-Path "package.json") {
    npm install
    Write-Host "`n✓ Backend dependencies installed!" -ForegroundColor Green
} else {
    Write-Host "❌ package.json not found!" -ForegroundColor Red
    exit
}

# Create a startup batch file
$startupScript = @"
@echo off
echo ╔════════════════════════════════════════╗
echo ║  UPI Fraud Detection - Development    ║
echo ║  Backend: http://localhost:5000      ║
echo ║  Frontend: http://localhost:8000     ║
echo ╚════════════════════════════════════════╝
echo.
cd /d "$backendPath"
npm start
pause
"@

$startupPath = Join-Path $PSScriptRoot "start-backend.bat"
Set-Content -Path $startupPath -Value $startupScript
Write-Host "✓ Created start-backend.bat" -ForegroundColor Green

# Create frontend startup script
$frontendStartup = @"
@echo off
echo ╔════════════════════════════════════════╗
echo ║  UPI Fraud Detection Frontend Server  ║
echo ║  Open: http://localhost:8000          ║
echo ╚════════════════════════════════════════╝
echo.
cd /d "$((Join-Path $PSScriptRoot 'frontend'))"
python -m http.server 8000
pause
"@

$frontendPath = Join-Path $PSScriptRoot "start-frontend.bat"
Set-Content -Path $frontendPath -Value $frontendStartup
Write-Host "✓ Created start-frontend.bat" -ForegroundColor Green

Write-Host "`n✓ Setup Complete!`n" -ForegroundColor Green
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Run start-backend.bat to start the Node.js server" -ForegroundColor White
Write-Host "2. In another terminal, run start-frontend.bat" -ForegroundColor White
Write-Host "3. Open http://localhost:8000 in your browser`n" -ForegroundColor White

Read-Host "Press Enter to exit"
