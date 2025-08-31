#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Paths
const DESKTOP_DIR = path.resolve(__dirname, '..');
const WEB_APP_DIR = path.resolve(DESKTOP_DIR, '../evebank');
const WEB_APP_DIST = path.join(WEB_APP_DIR, 'dist');
const RENDERER_DIR = path.join(DESKTOP_DIR, 'src/renderer');
const ASSETS_DIR = path.join(DESKTOP_DIR, 'assets');
const BUILD_DIR = path.join(DESKTOP_DIR, 'build');

// Ensure directories exist
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
}

// Copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Source directory does not exist: ${src}`);
    return false;
  }
  
  ensureDir(dest);
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
  
  return true;
}

// Copy file
function copyFile(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Source file does not exist: ${src}`);
    return false;
  }
  
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
  console.log(`Copied: ${src} -> ${dest}`);
  return true;
}

// Main preparation function
function prepareAssets() {
  console.log('Preparing EveBank Desktop assets...');
  
  // Ensure target directories exist
  ensureDir(RENDERER_DIR);
  ensureDir(ASSETS_DIR);
  ensureDir(BUILD_DIR);
  
  // Check if web app is built
  if (!fs.existsSync(WEB_APP_DIST)) {
    console.log('Web app not built. Building now...');
    try {
      execSync('npm run build', { cwd: WEB_APP_DIR, stdio: 'inherit' });
    } catch (err) {
      console.error('Failed to build web app:', err.message);
      process.exit(1);
    }
  }
  
  // Copy web app to renderer directory
  console.log('Copying web app to renderer directory...');
  if (copyDir(WEB_APP_DIST, RENDERER_DIR)) {
    console.log('Web app copied successfully');
  } else {
    console.error('Failed to copy web app');
    process.exit(1);
  }
  
  // Copy app logo
  const logoPath = path.join(WEB_APP_DIR, 'public/evebank_logo_4.svg');
  if (fs.existsSync(logoPath)) {
    copyFile(logoPath, path.join(ASSETS_DIR, 'evebank_logo_4.svg'));
    copyFile(logoPath, path.join(BUILD_DIR, 'icon.svg'));
    console.log('App logo copied successfully');
  } else {
    console.warn('App logo not found. Icons will not be generated.');
  }
  
  console.log('Asset preparation complete!');
}

// Run if called directly
if (require.main === module) {
  prepareAssets();
}

module.exports = { prepareAssets };
