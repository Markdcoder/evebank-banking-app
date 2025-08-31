# EveBank Mobile App Build Guide

This guide provides step-by-step instructions for building the EveBank mobile applications for both iOS and Android platforms.

## Prerequisites

### System Requirements
- **macOS** (required for iOS builds)
- **Node.js 20+**
- **React Native CLI**
- **Xcode 15+** (iOS development)
- **Android Studio** (Android development)
- **Java 17+**
- **Cocoapods** (iOS dependencies)

### Development Environment Setup

#### 1. Install Node.js and React Native CLI
```bash
# Install Node.js (use nvm for version management)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20

# Install React Native CLI
npm install -g @react-native-community/cli
```

#### 2. iOS Development Setup
```bash
# Install Xcode from App Store
# Install Xcode Command Line Tools
xcode-select --install

# Install Cocoapods
sudo gem install cocoapods
```

#### 3. Android Development Setup
```bash
# Download and install Android Studio
# Set ANDROID_HOME environment variable
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Install Java 17
brew install openjdk@17
export JAVA_HOME=/opt/homebrew/opt/openjdk@17
```

## Project Setup

### 1. Clone and Initialize
```bash
git clone <repository-url>
cd EveBank/mobile/react-native-app
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 3. Install iOS Dependencies
```bash
cd ios
pod install
cd ..
```

## Development Builds

### iOS Development
```bash
# Start Metro bundler
npm start

# Run on iOS simulator (in new terminal)
npx react-native run-ios

# Run on specific simulator
npx react-native run-ios --simulator="iPhone 15 Pro"

# Run on physical device
npx react-native run-ios --device="Your iPhone"
```

### Android Development
```bash
# Start Metro bundler
npm start

# Run on Android emulator/device (in new terminal)
npx react-native run-android

# Run in release mode
npx react-native run-android --variant=release
```

## Production Builds

### iOS Production Build (.ipa)

#### 1. Prepare for App Store
```bash
# Update version in package.json
# Update version and build number in ios/EveBank/Info.plist
```

#### 2. Archive Build
```bash
cd ios

# Clean build folder
xcodebuild clean -workspace EveBank.xcworkspace -scheme EveBank

# Create archive
xcodebuild archive \
  -workspace EveBank.xcworkspace \
  -scheme EveBank \
  -configuration Release \
  -archivePath ./EveBank.xcarchive \
  CODE_SIGN_IDENTITY="iPhone Distribution: Your Company" \
  PROVISIONING_PROFILE="Your_Provisioning_Profile_UUID"
```

#### 3. Export IPA
```bash
# Create ExportOptions.plist
cat > ExportOptions.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>method</key>
    <string>app-store</string>
    <key>teamID</key>
    <string>YOUR_TEAM_ID</string>
    <key>uploadBitcode</key>
    <false/>
    <key>uploadSymbols</key>
    <true/>
    <key>compileBitcode</key>
    <false/>
</dict>
</plist>
EOF

# Export IPA
xcodebuild -exportArchive \
  -archivePath ./EveBank.xcarchive \
  -exportPath ./build \
  -exportOptionsPlist ./ExportOptions.plist
```

#### 4. Alternative: Xcode GUI Build
```bash
# Open project in Xcode
open ios/EveBank.xcworkspace

# In Xcode:
# 1. Select "Any iOS Device" or your device
# 2. Product → Archive
# 3. Window → Organizer
# 4. Select archive → Distribute App
# 5. Choose App Store Connect
# 6. Follow the export wizard
```

### Android Production Build (.apk/.aab)

#### 1. Generate Signing Key
```bash
cd android/app

# Generate keystore
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore evebank-release-key.keystore \
  -alias evebank-key-alias \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

#### 2. Configure Signing
```bash
# Edit android/gradle.properties
echo "EVEBANK_UPLOAD_STORE_FILE=evebank-release-key.keystore" >> android/gradle.properties
echo "EVEBANK_UPLOAD_KEY_ALIAS=evebank-key-alias" >> android/gradle.properties
echo "EVEBANK_UPLOAD_STORE_PASSWORD=your_keystore_password" >> android/gradle.properties
echo "EVEBANK_UPLOAD_KEY_PASSWORD=your_key_password" >> android/gradle.properties
```

#### 3. Update build.gradle
```gradle
// In android/app/build.gradle, add:
android {
    ...
    signingConfigs {
        release {
            if (project.hasProperty('EVEBANK_UPLOAD_STORE_FILE')) {
                storeFile file(EVEBANK_UPLOAD_STORE_FILE)
                storePassword EVEBANK_UPLOAD_STORE_PASSWORD
                keyAlias EVEBANK_UPLOAD_KEY_ALIAS
                keyPassword EVEBANK_UPLOAD_KEY_PASSWORD
            }
        }
    }
    buildTypes {
        release {
            ...
            signingConfig signingConfigs.release
        }
    }
}
```

#### 4. Build Release APK
```bash
cd android

# Clean build
./gradlew clean

# Build release APK
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/app-release.apk
```

#### 5. Build App Bundle (AAB) for Google Play
```bash
# Build release AAB
./gradlew bundleRelease

# AAB location: android/app/build/outputs/bundle/release/app-release.aab
```

## Build Optimization

### 1. Bundle Size Optimization
```bash
# Enable Proguard/R8 (Android)
# In android/app/build.gradle:
buildTypes {
    release {
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
}

# iOS bundle optimization
# In Xcode build settings:
# - Enable "Optimize for Size" (-Os)
# - Enable "Strip Debug Symbols"
# - Enable "Strip Swift Symbols"
```

### 2. Performance Optimization
```bash
# Enable Hermes JavaScript engine (Android)
# In android/app/build.gradle:
project.ext.react = [
    enableHermes: true
]

# iOS optimization in Xcode:
# - Enable "Whole Module Optimization"
# - Set "Optimization Level" to "Fastest, Smallest"
```

## Testing

### 1. Unit Testing
```bash
# Run Jest tests
npm test

# Run with coverage
npm test -- --coverage
```

### 2. E2E Testing
```bash
# Install Detox
npm install -g detox-cli
npm install --save-dev detox

# iOS E2E tests
detox build --configuration ios.sim.release
detox test --configuration ios.sim.release

# Android E2E tests
detox build --configuration android.emu.release
detox test --configuration android.emu.release
```

### 3. Device Testing
```bash
# Test on multiple iOS simulators
for simulator in "iPhone 14" "iPhone 14 Pro" "iPad Pro (12.9-inch)"; do
  npx react-native run-ios --simulator="$simulator"
done

# Test on Android devices with different API levels
adb devices  # List connected devices
npx react-native run-android --deviceId=<device_id>
```

## App Store Submission

### iOS App Store

#### 1. App Store Connect Setup
```bash
# Requirements:
# - Apple Developer Account ($99/year)
# - App Store Connect access
# - Provisioning profiles
# - Distribution certificates
```

#### 2. Upload to App Store Connect
```bash
# Using Xcode Organizer:
# 1. Archive → Distribute App
# 2. App Store Connect
# 3. Upload

# Using Application Loader or Transporter:
# 1. Export IPA for App Store
# 2. Use Transporter app to upload
```

#### 3. App Store Listing
- App name: EveBank
- Category: Finance
- Description: Premium digital banking platform
- Keywords: banking, finance, money, transfer, mobile banking
- Screenshots: Include iPhone and iPad screenshots
- App icon: 1024x1024 PNG

### Google Play Store

#### 1. Google Play Console Setup
```bash
# Requirements:
# - Google Play Console account ($25 one-time fee)
# - Signed AAB file
# - Privacy policy URL
# - Content rating certificate
```

#### 2. Upload AAB
```bash
# In Google Play Console:
# 1. Create new app
# 2. Production → Create new release
# 3. Upload AAB file
# 4. Fill release notes
# 5. Review and rollout
```

#### 3. Play Store Listing
- App name: EveBank
- Category: Finance
- Description: Secure mobile banking with premium features
- Screenshots: Include phone and tablet screenshots
- Feature graphic: 1024x500 PNG
- App icon: 512x512 PNG

## Continuous Integration

### GitHub Actions Workflow
```yaml
# .github/workflows/mobile-build.yml
name: Mobile App Build

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install dependencies
        run: |
          cd mobile/react-native-app
          npm install
          cd ios && pod install
      - name: Build iOS
        run: |
          cd mobile/react-native-app
          npx react-native run-ios --configuration Release

  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - uses: actions/setup-java@v3
        with:
          distribution: 'zulu'
          java-version: '17'
      - name: Build Android
        run: |
          cd mobile/react-native-app
          npm install
          cd android && ./gradlew assembleRelease
```

## Troubleshooting

### Common iOS Issues
```bash
# Pod install issues
cd ios
pod deintegrate
pod clean
pod install

# Xcode build issues
# Clean build folder: Product → Clean Build Folder
# Reset simulator: Device → Erase All Content and Settings

# Certificate issues
# Check in Xcode: Preferences → Accounts → Download Manual Profiles
```

### Common Android Issues
```bash
# Gradle issues
cd android
./gradlew clean
./gradlew build

# ADB issues
adb kill-server
adb start-server

# Emulator issues
# Wipe emulator data in Android Studio
# Cold boot emulator
```

### Metro Bundler Issues
```bash
# Reset Metro cache
npx react-native start --reset-cache

# Clear watchman cache
watchman watch-del-all

# Clear npm cache
npm start -- --reset-cache
```

## Final Deliverables

After successful builds, you will have:

1. **iOS Application**: `EveBank.ipa` ready for App Store submission
2. **Android Application**: `app-release.aab` for Google Play Store
3. **Debug APK**: `app-debug.apk` for testing
4. **Source Maps**: For crash reporting and debugging
5. **Build Artifacts**: For CI/CD pipeline integration

Both applications will maintain all EveBank features:
- Premium Chase Bank-style design
- Complete banking functionality
- Biometric authentication
- Push notifications
- Offline capabilities
- Multi-currency support
- Real-time transaction processing

---

**Note**: Building mobile applications requires proper development environment setup and valid certificates/keys for distribution. This guide provides the complete framework for successful mobile app builds.