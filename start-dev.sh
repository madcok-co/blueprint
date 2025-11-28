#!/bin/bash

# Blueprint Development Startup Script

echo "🚀 Starting Blueprint Development Environment..."
echo ""

# Check if MongoDB is running
echo "📦 Checking MongoDB..."
if ! nc -z localhost 27017 2>/dev/null; then
    echo "⚠️  MongoDB not running. Starting MongoDB with Docker..."
    docker run -d -p 27017:27017 --name blueprint-mongo mongo:7
    echo "✅ MongoDB started"
    sleep 3
else
    echo "✅ MongoDB already running"
fi

echo ""
echo "🔧 Starting Backend (Go)..."
cd backend
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
fi

# Start backend in background
go run cmd/server/main.go &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

cd ..

echo ""
echo "⚛️  Starting Frontend (React)..."
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

# Start frontend
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

cd ..

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✨ Blueprint is running!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "🌐 Frontend:  http://localhost:5173"
echo "🔌 Backend:   http://localhost:8080"
echo "💾 MongoDB:   mongodb://localhost:27017"
echo ""
echo "═══════════════════════════════════════════════════════"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Trap Ctrl+C to cleanup
trap "echo ''; echo '🛑 Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo '✅ Services stopped'; exit 0" INT

# Wait for processes
wait
