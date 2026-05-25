@echo off
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        UPI FRAUD DETECTION - BACKEND SERVER               ║
echo ║                 Windows Batch Script                       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo Install from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Get backend directory
cd /d "%~dp0backend"

echo.
echo ✓ Node.js found: 
node --version

echo.
echo Installing dependencies if needed...
if not exist "node_modules" (
    npm install
)

echo.
echo Starting backend server...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Backend is running at: http://localhost:5000            ║
echo ║                                                            ║
echo ║  Start frontend in another terminal:                     ║
echo ║  Run: start-frontend.bat                                 ║
echo ║                                                            ║
echo ║  Then open: http://localhost:8000                        ║
echo ║                                                            ║
echo ║  Press Ctrl+C to stop the server                         ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

npm start

pause
