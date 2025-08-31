# EveBank Mobile Apps Build Guide

## Overview
This guide provides comprehensive instructions for building native iOS (.ipa) and Android (.apk) applications from the EveBank web application.

## Prerequisites

### For Android Development
- **Node.js**: Version 16+ (recommended: 18 or 20)
- **Java JDK**: Version 8 or 11 (JDK 17+ may cause compatibility issues with older Cordova versions)
- **Android Studio**: Latest version with Android SDK
- **Android SDK Build Tools**: Version 30.0.0 or higher
- **Gradle**: Will be automatically downloaded by Cordova

### For iOS Development (macOS only)
- **Xcode**: Latest version from App Store
- **iOS SDK**: Latest version (bundled with Xcode)
- **CocoaPods**: `sudo gem install cocoapods`
- **ios-deploy**: `npm install -g ios-deploy`

## Environment Setup

### Android Environment
```bash
# Set environment variables (add to ~/.bashrc or ~/.zshrc)
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_SDK_ROOT/tools:$ANDROID_SDK_ROOT/platform-tools

# Verify Java installation
java -version

# Install required Android SDK components
sdkmanager "platform-tools" "platforms;android-30" "build-tools;30.0.3"
```

### iOS Environment (macOS)
```bash
# Install Xcode command line tools
xcode-select --install

# Install CocoaPods
sudo gem install cocoapods
pod setup
```

## Project Structure
The mobile project is located in `/EveBankMobile/` with the following structure:
```
EveBankMobile/
├── config.xml              # Cordova configuration
├── package.json            # Node.js dependencies
├── www/                    # Web application files
│   ├── index.html         # Main entry point
│   ├── assets/            # CSS, JS, and static assets
│   └── evebank_logo_4.svg # App logo
├── platforms/             # Platform-specific files
│   ├── android/           # Android project files
│   └── ios/               # iOS project files (when added)
├── plugins/               # Cordova plugins
└── hooks/                 # Build hooks
```

## Build Instructions

### Step 1: Install Dependencies
```bash
# Navigate to the mobile project
cd EveBankMobile

# Install Cordova globally
npm install -g cordova

# Install project dependencies
npm install
```

### Step 2: Platform Setup

#### Android
```bash
# Add Android platform (if not already added)
cordova platform add android@10.1.2

# Check requirements
cordova requirements android
```

#### iOS (macOS only)
```bash
# Add iOS platform
cordova platform add ios

# Check requirements
cordova requirements ios
```

### Step 3: Build Applications

#### Android APK
```bash
# Debug build
cordova build android

# Release build (requires signing)
cordova build android --release

# APK location: platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

#### iOS IPA (macOS only)
```bash
# Debug build
cordova build ios

# Open in Xcode for release build and signing
open platforms/ios/EveBank.xcworkspace
```

## Troubleshooting

### Common Android Issues

1. **Build Tools Version Mismatch**
   ```bash
   # Update config.xml with compatible versions
   # See config.xml for current settings
   ```

2. **Java Version Issues**
   ```bash
   # Use Java 8 or 11 for older Cordova versions
   # Switch Java versions with update-alternatives (Linux)
   sudo update-alternatives --config java
   ```

3. **Android SDK Missing**
   ```bash
   # Install via Android Studio or command line
   sdkmanager "platforms;android-30" "build-tools;30.0.3"
   ```

### Common iOS Issues

1. **Code Signing**
   - Open project in Xcode
   - Select your development team
   - Configure provisioning profiles

2. **Device Installation**
   ```bash
   # Install on connected device
   cordova run ios --device
   ```

## Alternative Build Methods

### Using Capacitor (Recommended for new projects)
```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

# Initialize Capacitor
npx cap init EveBank com.evebank.app

# Add platforms
npx cap add android
npx cap add ios

# Copy web assets and open in native IDE
npx cap copy
npx cap open android  # Opens Android Studio
npx cap open ios      # Opens Xcode (macOS only)
```

### Using Expo (React Native approach)
```bash
# Install Expo CLI
npm install -g @expo/cli

# Create new Expo project
npx create-expo-app EveBankExpo

# Add web support
npx expo install react-dom react-native-web
```

## App Store Deployment

### Android (Google Play Store)
1. Generate signed APK or AAB
2. Create Google Play Console account
3. Upload and configure app listing
4. Submit for review

### iOS (Apple App Store)
1. Configure app in Xcode with proper signing
2. Archive and upload to App Store Connect
3. Configure app metadata
4. Submit for review

## Configuration Notes

### Current Configuration (config.xml)
- **Package ID**: com.evebank.app
- **App Name**: EveBank
- **Target SDK**: Android 30, iOS 14+
- **Minimum SDK**: Android 21 (API level 21)

### Customization Options
- App icons: Replace in `resources/` directory
- Splash screens: Configure in config.xml
- Permissions: Add platform-specific preferences
- Plugins: Install additional Cordova plugins as needed

## Performance Optimization

1. **Web App Optimization**
   - Minimize JavaScript bundles
   - Optimize images and assets
   - Enable lazy loading

2. **Native Performance**
   - Use native plugins for intensive operations
   - Implement proper caching strategies
   - Optimize database operations

## Security Considerations

1. **Code Obfuscation**
   - Minify JavaScript in production
   - Use ProGuard for Android

2. **API Security**
   - Implement certificate pinning
   - Use secure storage for sensitive data
   - Validate all user inputs

## Support and Resources

- **Cordova Documentation**: https://cordova.apache.org/docs/
- **Android Developer Guide**: https://developer.android.com/
- **iOS Developer Guide**: https://developer.apple.com/ios/
- **Capacitor Documentation**: https://capacitorjs.com/docs/

---

**Note**: This guide assumes a proper development environment. The current build environment has limitations that prevent complete APK/IPA generation due to Android SDK version constraints and package manager restrictions.