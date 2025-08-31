#!/bin/bash

# EveBank Desktop Build Script
# Builds distribution packages for all supported platforms

set -e

echo "🏦 Building EveBank Desktop Application"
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

# Build the application
echo "🔨 Building TypeScript and copying assets..."
npm run build

# Create distribution directory
mkdir -p releases

echo "\n📱 Creating distribution packages..."

# Build for Linux (current platform)
echo "🐧 Building for Linux..."
npm run dist:linux 2>/dev/null || echo "⚠️  Linux build failed or skipped"

# Build for macOS (if on macOS or with cross-compilation)
echo "🍎 Building for macOS..."
npm run dist:mac 2>/dev/null || echo "⚠️  macOS build failed or skipped (requires macOS or cross-compilation setup)"

# Build for Windows (if wine/cross-compilation is available)
echo "🪟 Building for Windows..."
npm run dist:win 2>/dev/null || echo "⚠️  Windows build failed or skipped (requires Wine or cross-compilation setup)"

echo "\n✅ Build process completed!"
echo "\n📂 Distribution files are located in the 'dist/' directory"
echo "   - Linux: dist/EveBank-*.AppImage, dist/EveBank-*.deb, dist/EveBank-*.rpm"
echo "   - macOS: dist/EveBank-*.dmg, dist/EveBank-*-mac.zip"
echo "   - Windows: dist/EveBank Setup *.exe, dist/EveBank-*-win.zip"

echo "\n🚀 To test the application locally:"
echo "   npm start"

echo "\n📖 For more information, see README.md"
