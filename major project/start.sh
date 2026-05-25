#!/bin/bash
# UPI Fraud Detection - Quick Start Script for macOS/Linux

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║         UPI FRAUD DETECTION - ONE-CLICK START              ║"
echo "║                 macOS / Linux Script                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Install with: brew install node (macOS) or apt-get install nodejs (Linux)"
    exit 1
fi

echo "✓ Node.js found: $(node --version)"
echo "✓ npm found: $(npm --version)"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

echo ""
echo "✓ Setup complete!"
echo ""
echo "Starting servers..."
echo ""

# Start backend in background
echo "🚀 Starting backend server (localhost:5000)..."
cd backend
npm start &
BACKEND_PID=$!
cd ..

# Give backend time to start
sleep 2

# Start frontend
echo ""
echo "🚀 Starting frontend server (localhost:8000)..."
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║  Open your browser and go to: http://localhost:8000       ║"
echo "║  Backend API: http://localhost:5000                        ║"
echo "║                                                            ║"
echo "║  Press Ctrl+C to stop both servers                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

cd frontend
python3 -m http.server 8000

# Cleanup
kill $BACKEND_PID 2>/dev/null
