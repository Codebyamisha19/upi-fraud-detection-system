@echo off
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║      UPI FRAUD DETECTION - FRONTEND SERVER                ║
echo ║                 Windows Batch Script                       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed!
    echo.
    echo You have two options:
    echo 1. Install Python from: https://www.python.org/downloads/
    echo 2. Use Node.js instead: npx http-server
    echo.
    pause
    exit /b 1
)

REM Get current directory
cd /d "%~dp0frontend"

echo.
echo ✓ Python found!
echo.
echo Starting frontend server...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Frontend is running at: http://localhost:8000            ║
echo ║                                                            ║
echo ║  Make sure backend is running:                           ║
echo ║  Backend should be at: http://localhost:5000             ║
echo ║                                                            ║
echo ║  Press Ctrl+C to stop the server                         ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

python -m http.server 8000

pause
