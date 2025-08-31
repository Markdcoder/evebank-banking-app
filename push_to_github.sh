#!/bin/bash

# EveBank GitHub Upload Script
# This script uploads the complete EveBank project to GitHub

echo "🏦 EveBank GitHub Upload Script"
echo "==============================="

# Set Git configuration
git config user.name "MARK FLEMING"
git config user.email "markfleming196021@gmail.com"

echo "✅ Git configuration set"

# Check git status
echo "📋 Checking git status..."
git status

# Add all files
echo "📁 Adding all files to git..."
git add .

# Show what's being committed
echo "📝 Files to be committed:"
git status --short

# Commit changes
echo "💾 Committing changes..."
git commit -m "🚀 Complete EveBank Application Suite - Web, Desktop, Mobile Apps"

# Show current branch and commits
echo "🌿 Current branch and recent commits:"
git branch -v
git log --oneline -3

echo ""
echo "🎉 Local repository is ready!"
echo "📤 To push to GitHub, you'll need to authenticate."
echo "🔗 Repository URL: https://github.com/markdcoder/evebank-banking-app.git"
echo ""
echo "Manual push command:"
echo "git push origin main"
echo ""
echo "✨ All EveBank applications are ready for upload!"
