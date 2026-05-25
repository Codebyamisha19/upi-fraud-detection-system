@echo off
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║         UPI FRAUD DETECTION - SETUP SCRIPT                 ║
echo ║                    Windows Batch File                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo Installing Node.js...
    echo Download from: https://nodejs.org/
    echo.
    pause
) else (
    echo ✓ Node.js found!
    node --version
    echo.
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed!
    pause
) else (
    echo ✓ npm found!
    npm --version
    echo.
)

REM Navigate to backend directory
cd /d "%~dp0backend"
echo.
echo Installing backend dependencies...
npm install

echo.
echo ✓ Setup complete!
echo.
echo Next steps:
echo 1. Keep this window open for the backend server
echo 2. Open another terminal and cd to frontend folder
echo 3. Run: python -m http.server 8000
echo 4. Open http://localhost:8000 in your browser
echo.

REM Start the server
echo Starting server...
npm start

pause
