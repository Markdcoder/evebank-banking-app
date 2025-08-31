# EveBank Desktop Deployment Guide

This guide covers building and distributing the EveBank Desktop application for macOS and Windows.

## Prerequisites

### General Requirements
- Node.js 18 or later
- npm or yarn package manager
- Git (for version control)

### Platform-Specific Requirements

#### For macOS builds:
- macOS 10.15 or later
- Xcode Command Line Tools
- Apple Developer account (for code signing and notarization)
- Apple Developer certificate installed in Keychain

#### For Windows builds:
- Windows 10 or later, OR
- Linux/macOS with Wine installed for cross-compilation
- Code signing certificate (optional but recommended)

## Quick Start

### 1. Install Dependencies
```bash
cd /workspace/EveBank/desktop
npm install
```

### 2. Test the Application
```bash
# Quick test
npm start

# Or use the test script
./scripts/test-app.sh
```

### 3. Build Distribution Packages
```bash
# Build for current platform only
npm run dist

# Build for all platforms (requires proper setup)
./scripts/build-all.sh
```

## Platform-Specific Building

### macOS Distribution

#### Building on macOS
```bash
# Create .dmg installer and .zip archive
npm run dist:mac
```

#### Outputs
- `dist/EveBank-1.0.0.dmg` - DMG installer
- `dist/EveBank-1.0.0-mac.zip` - ZIP archive
- Universal binary supporting both Intel and Apple Silicon

#### Code Signing (Optional)
1. Install your Apple Developer certificate in Keychain
2. Update `package.json` build configuration:
```json
"mac": {
  "identity": "Developer ID Application: Your Name (TEAM_ID)",
  "hardenedRuntime": true,
  "gatekeeperAssess": false
}
```

#### Notarization (Optional)
1. Add notarization configuration to `package.json`:
```json
"afterSign": "scripts/notarize.js",
"mas": {
  "identity": "3rd Party Mac Developer Application: Your Name (TEAM_ID)"
}
```

2. Set environment variables:
```bash
export APPLE_ID="your-apple-id@email.com"
export APPLE_ID_PASSWORD="app-specific-password"
export APPLE_TEAM_ID="your-team-id"
```

### Windows Distribution

#### Building on Windows
```bash
# Create .exe installer and portable app
npm run dist:win
```

#### Building on Linux/macOS (Cross-compilation)
1. Install Wine:
```bash
# On Ubuntu/Debian
sudo apt install wine

# On macOS
brew install wine
```

2. Build:
```bash
npm run dist:win
```

#### Outputs
- `dist/EveBank Setup 1.0.0.exe` - NSIS installer
- `dist/EveBank-1.0.0-win.zip` - Portable application

#### Code Signing (Optional)
1. Obtain a code signing certificate (.p12 file)
2. Update `package.json`:
```json
"win": {
  "certificateFile": "path/to/certificate.p12",
  "certificatePassword": "certificate-password",
  "signingHashAlgorithms": ["sha256"]
}
```

## Advanced Configuration

### Auto-Updates

The application includes built-in auto-update support using `electron-updater`.

#### GitHub Releases (Default)
1. Update `package.json` publish configuration:
```json
"publish": {
  "provider": "github",
  "owner": "your-username",
  "repo": "evebank-desktop"
}
```

2. Create GitHub releases with attached distribution files
3. The app will automatically check for updates on startup

#### Custom Update Server
1. Update publish configuration:
```json
"publish": {
  "provider": "generic",
  "url": "https://your-update-server.com/updates/"
}
```

2. Upload distribution files to your server following electron-updater conventions

### Icon Customization

Replace the default icons in the `build/` directory:
- `icon.icns` - macOS icon (512x512 minimum)
- `icon.ico` - Windows icon (256x256 recommended)
- `icon.png` - Linux icon (512x512 recommended)

### Application Metadata

Update application information in `package.json`:
```json
{
  "name": "evebank-desktop",
  "version": "1.0.0",
  "description": "EveBank Desktop - Professional Banking Application",
  "author": "Your Company Name",
  "homepage": "https://your-website.com",
  "build": {
    "appId": "com.yourcompany.evebank",
    "productName": "EveBank",
    "copyright": "Copyright © 2025 Your Company"
  }
}
```

## Distribution

### Release Process

1. **Version Bump**
   ```bash
   npm version patch|minor|major
   ```

2. **Build All Platforms**
   ```bash
   ./scripts/build-all.sh
   ```

3. **Test Distribution Packages**
   - Test installation on clean systems
   - Verify auto-updater functionality
   - Check code signing and security warnings

4. **Upload to Distribution Channels**
   - GitHub Releases
   - Company website
   - App stores (if applicable)

### File Verification

Always verify distribution packages before release:

```bash
# Check file sizes (should be 200-600MB)
ls -lh dist/*.{dmg,exe,AppImage}

# Verify code signatures
# macOS
codesign -dv --verbose=4 dist/mac/EveBank.app
spctl -a -t exec -vv dist/mac/EveBank.app

# Windows (requires signtool)
signtool verify /pa /v "dist/EveBank Setup 1.0.0.exe"
```

## Troubleshooting

### Common Issues

**Build Fails with Permission Errors**
- Ensure proper file permissions on build scripts
- On Linux/macOS: `chmod +x scripts/*.sh`

**Missing Dependencies**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Update Electron: `npm update electron electron-builder`

**Code Signing Failures**
- Verify certificate installation and validity
- Check Apple Developer account status
- Ensure proper entitlements configuration

**Large Application Size**
- Review included files in `package.json` build configuration
- Exclude unnecessary development files
- Consider using `asar` packaging

### Debug Mode

Run builds with debug output:
```bash
DEBUG=electron-builder npm run dist
```

### Testing Distribution Packages

1. **Virtual Machines**
   - Test on clean VM instances
   - Verify installation process
   - Check application functionality

2. **Different User Accounts**
   - Test with non-administrator accounts
   - Verify permission requirements
   - Check application data storage

## Security Considerations

### Code Signing
- Always sign distribution packages for production
- Use valid certificates from trusted authorities
- Implement proper key management practices

### Application Security
- Keep Electron version updated
- Review security configuration in `main.ts`
- Implement proper CSP policies
- Validate all external inputs

### Update Security
- Use HTTPS for update servers
- Implement signature verification
- Consider staged rollouts for updates

## Support

For deployment questions and issues:
1. Check this documentation
2. Review Electron Builder documentation
3. Check platform-specific signing guides
4. Consult security best practices

Remember to test thoroughly on target platforms before release!
