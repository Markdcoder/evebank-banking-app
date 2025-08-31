# EveBank Mobile Application

## Quick Start

### Android
1. **Option A**: Install pre-built APK (when available)
   - Enable "Unknown Sources" in Android Settings
   - Install the APK file
   
2. **Option B**: Build from source
   ```bash
   cd EveBankMobile/
   cordova platform add android
   cordova build android
   ```

### iOS
Requires macOS with Xcode:
```bash
cd EveBankMobile/
cordova platform add ios
cordova build ios
```
Then open in Xcode and deploy to device.

## What's Included
- Complete Cordova/PhoneGap project
- React-based mobile interface
- Platform-specific configurations
- Build scripts and assets

## System Requirements
- **Android**: 7.0+ (API level 24)
- **iOS**: 11.0+
- **Storage**: 100MB free space
- **Internet**: Required for banking operations

## Development Prerequisites
```bash
# Install required tools
npm install -g cordova
npm install -g @ionic/cli

# For Android
# Install Android Studio and SDK

# For iOS (macOS only)
# Install Xcode from App Store
```

## Features
✅ Touch-optimized interface  
✅ Push notifications (when configured)  
✅ Offline transaction viewing  
✅ Biometric authentication ready  
✅ Native mobile experience  

## Building Instructions

### Android APK
```bash
# Debug build
cordova build android

# Release build (requires signing)
cordova build android --release
```

### iOS App
```bash
# Build for iOS
cordova build ios

# Open in Xcode
open platforms/ios/EveBank.xcworkspace
```

## Configuration
Edit `config.xml` to customize:
- App name and description
- Version numbers
- Permissions and features
- Icon and splash screens

## Technical Stack
- Apache Cordova/PhoneGap
- React + TypeScript
- Tailwind CSS
- Supabase backend integration

---
**Author**: MiniMax Agent  
**Version**: 1.0.0
