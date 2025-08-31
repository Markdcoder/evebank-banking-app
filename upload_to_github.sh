#!/bin/bash

# EveBank GitHub Upload Script
# This script will upload your EveBank repository to GitHub

echo "🏦 EveBank - GitHub Upload Script"
echo "================================="
echo ""

# Check if we're in the right directory
if [ ! -f "README.md" ] || [ ! -d "evebank" ]; then
    echo "❌ Error: Please run this script from the EveBank root directory"
    exit 1
fi

echo "📁 Current directory: $(pwd)"
echo "📊 Repository status:"
git status --short

echo ""
echo "🔗 Adding GitHub remote repository..."
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/markdcoder/evebank-banking-app.git

echo "✅ Remote repository added: https://github.com/markdcoder/evebank-banking-app.git"
echo ""

echo "🚀 Attempting to push to GitHub..."
echo "📝 If prompted for credentials:"
echo "   Username: markdcoder"
echo "   Password: [Use your GitHub Personal Access Token]"
echo ""

# Attempt to push
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SUCCESS! EveBank has been uploaded to GitHub!"
    echo "🔗 Repository URL: https://github.com/markdcoder/evebank-banking-app"
    echo "📱 Live Demo: https://1m5mk6dxfr2c.space.minimax.io"
    echo ""
    echo "✨ Your repository includes:"
    echo "   • Complete React TypeScript frontend"
    echo "   • Supabase backend with PostgreSQL"
    echo "   • Mobile app builds (iOS + Android)"
    echo "   • Professional documentation"
    echo "   • 398 files with 58,252+ lines of code"
else
    echo ""
    echo "⚠️  Authentication required. Please follow these steps:"
    echo ""
    echo "🔑 Option 1: Personal Access Token (Recommended)"
    echo "   1. Go to: https://github.com/settings/tokens"
    echo "   2. Click 'Generate new token' → 'Generate new token (classic)'"
    echo "   3. Select 'repo' scope and generate"
    echo "   4. Run: git push -u origin main"
    echo "   5. Username: markdcoder"
    echo "   6. Password: [paste your token]"
    echo ""
    echo "🔑 Option 2: GitHub CLI (Alternative)"
    echo "   1. Install: brew install gh (or visit: https://cli.github.com/)"
    echo "   2. Run: gh auth login"
    echo "   3. Run: git push -u origin main"
    echo ""
    echo "📋 Manual Upload Option:"
    echo "   1. Zip the EveBank folder"
    echo "   2. Go to: https://github.com/markdcoder/evebank-banking-app"
    echo "   3. Use 'uploading an existing file' option"
fi

echo ""
echo "📚 For detailed instructions, see: GITHUB_UPLOAD_INSTRUCTIONS.md"
