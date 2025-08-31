# EveBank Application Installation Guide

Welcome to EveBank! This guide will help you install and run the EveBank banking application on various platforms.

## 📱 Available Versions

- **Web Application** - Runs in any modern web browser
- **Desktop Application** - Native app for Windows, macOS, and Linux
- **Mobile Application** - Hybrid app for iOS and Android (source code included)

---

## 🌐 Web Application Installation

### Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for backend features)

### Installation Steps
1. **Download**: Extract the web application files from `web/` folder
2. **Deploy**: Upload all files to a web server or open `index.html` locally
3. **Access**: Open the application in your browser

### Local Development Server
```bash
# If you have Node.js installed
npx serve web/
# Or use Python
python -m http.server 8000
```

### Features
- ✅ Account management
- ✅ Transfers and payments
- ✅ Transaction history
- ✅ Bill payments
- ✅ Wire transfers
- ✅ Mobile-responsive design

---

## 💻 Desktop Application Installation

### Windows Installation
1. **Download**: `evebank-windows.exe` (when available)
2. **Install**: Double-click the executable and follow the installer
3. **Run**: Launch from Start Menu or Desktop shortcut

### macOS Installation
1. **Download**: `evebank-macos.dmg` (when available)
2. **Install**: Open the DMG file and drag EveBank to Applications folder
3. **Run**: Launch from Applications folder

### Linux Installation
1. **Download**: Extract `evebank-linux.tar.gz`
2. **Install**: 
   ```bash
   tar -xzf evebank-linux.tar.gz
   cd evebank-linux
   chmod +x evebank-desktop
   ```
3. **Run**: Execute `./evebank-desktop`

### System Requirements
- **Windows**: Windows 10 or later
- **macOS**: macOS 10.12 or later
- **Linux**: Most modern distributions (Ubuntu 18.04+, CentOS 7+, etc.)
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 500MB free space

---

## 📱 Mobile Application Installation

### Android Installation

#### Option 1: Pre-built APK (Recommended)
1. **Download**: `evebank-mobile.apk` (when available)
2. **Enable**: Allow installation from unknown sources in Android settings
3. **Install**: Tap the APK file and follow installation prompts
4. **Run**: Launch EveBank from your app drawer

#### Option 2: Build from Source
1. **Prerequisites**:
   ```bash
   # Install Node.js and npm
   npm install -g cordova
   npm install -g @ionic/cli
   
   # Install Android SDK and Android Studio
   ```

2. **Build**:
   ```bash
   cd mobile/EveBankMobile
   cordova platform add android
   cordova build android --release
   ```

3. **Install**: Transfer the APK to your device and install

### iOS Installation

#### Build from Source (Requires macOS and Xcode)
1. **Prerequisites**:
   ```bash
   npm install -g cordova
   npm install -g @ionic/cli
   
   # Install Xcode from App Store
   ```

2. **Build**:
   ```bash
   cd mobile/EveBankMobile
   cordova platform add ios
   cordova build ios
   ```

3. **Deploy**: Open the project in Xcode and deploy to your device

### Mobile System Requirements
- **Android**: Android 7.0 (API level 24) or higher
- **iOS**: iOS 11.0 or higher
- **Storage**: 100MB free space
- **Internet**: Required for banking operations

---

## 🔧 Development Setup

### Prerequisites
- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)

### Setup Instructions
1. **Clone/Download** the complete source code
2. **Web Application**:
   ```bash
   cd evebank/
   npm install
   npm run dev
   ```

3. **Desktop Application**:
   ```bash
   cd desktop/
   npm install
   npm run build
   npm run start
   ```

4. **Mobile Application**:
   ```bash
   cd mobile/EveBankMobile/
   npm install
   cordova platform add android ios
   cordova build
   ```

---

## 🗄️ Backend Configuration

### Supabase Setup (Required for full functionality)
1. **Create Account**: Sign up at [supabase.com](https://supabase.com)
2. **Create Project**: Initialize a new Supabase project
3. **Database Setup**: Import the SQL migrations from `supabase/migrations/`
4. **Edge Functions**: Deploy functions from `supabase/functions/`
5. **Configuration**: Update environment variables with your Supabase credentials

### Environment Variables
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 🚀 Quick Start

### Web (Fastest)
1. Open `web/index.html` in your browser
2. Use demo credentials or register a new account
3. Explore the banking features

### Desktop
1. Download and install the appropriate desktop version
2. Launch the application
3. Connect to your Supabase backend (if configured)

### Mobile
1. Install the APK on Android or build for iOS
2. Launch the app
3. Register or login to start banking

---

## 🔐 Security Notes

- **Demo Mode**: The application includes demo data for testing
- **Production Use**: Configure proper authentication and SSL certificates
- **Data Privacy**: All user data is stored securely in Supabase
- **Updates**: Check for updates regularly for security patches

---

## 📞 Support

- **Documentation**: Check the included README files
- **Issues**: Report bugs and feature requests
- **Community**: Join our developer community for support

---

## 📄 License

EveBank is open source software. See LICENSE file for details.

---

**Author**: MiniMax Agent  
**Last Updated**: August 31, 2025  
**Version**: 1.0.0
