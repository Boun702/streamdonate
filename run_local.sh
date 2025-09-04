#!/bin/bash

# StreamDonate Platform - Local Development Script
# This script starts both backend and frontend in development mode

set -e

echo "🚀 Starting StreamDonate Platform in Development Mode"
echo "=================================================="

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your API keys before continuing."
    echo "📖 See README.md for instructions on getting API keys."
    exit 1
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if ports are available
check_port() {
    local port=$1
    local service=$2
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "❌ Port $port is already in use (needed for $service)"
        echo "Please stop the service using port $port and try again."
        exit 1
    fi
}

echo "🔍 Checking if required ports are available..."
check_port 3000 "Frontend"
check_port 5000 "Backend"
check_port 5432 "Database"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    docker-compose down
    echo "✅ Services stopped."
}

# Set trap to cleanup on script exit
trap cleanup EXIT INT TERM

# Start services with Docker Compose
echo "🐳 Starting services with Docker Compose..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ Some services failed to start. Checking logs..."
    docker-compose logs
    exit 1
fi

echo ""
echo "✅ All services are running!"
echo ""
echo "🌐 Access URLs:"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:5000"
echo "   API Docs:  http://localhost:5000/health"
echo ""
echo "📊 Test URLs:"
echo "   Demo Page: http://localhost:3000/s/test_streamer"
echo "   Dashboard: http://localhost:3000/dashboard"
echo ""
echo "🔧 Development Commands:"
echo "   View logs:     docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart:       docker-compose restart"
echo ""
echo "📖 For more information, see README.md"
echo ""

# Follow logs
echo "📋 Following logs (Press Ctrl+C to stop)..."
docker-compose logs -f

