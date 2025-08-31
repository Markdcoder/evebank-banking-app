#!/bin/bash

# EveBank Desktop Test Script
# Tests the desktop application in development mode

set -e

echo "🏦 Testing EveBank Desktop Application"
echo "=====================================\n"

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the desktop directory"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if the web app is built
if [ ! -f "../evebank/dist/index.html" ]; then
    echo "🔨 Building EveBank web application..."
    cd ../evebank
    npm run build
    cd ../desktop
fi

# Build the desktop app
echo "🔨 Building desktop application..."
npm run build

echo "\n🚀 Starting EveBank Desktop..."
echo "   - The application window should open automatically"
echo "   - Press Ctrl+C to stop the application"
echo "   - Check the console for any error messages\n"

# Start the application
npm start
