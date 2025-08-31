# EveBank - Complete Banking Application Suite

![EveBank Logo](evebank/public/logo.svg)

## 🏦 Overview

EveBank is a comprehensive digital banking application suite that provides secure and modern banking services across multiple platforms. This repository contains the complete source code for:

- **Web Application** - Full-featured React web app
- **Desktop Applications** - Native apps for macOS and Windows  
- **Mobile Applications** - Cross-platform apps for iOS and Android
- **Backend Services** - Supabase integration with secure APIs

## 🚀 Quick Start

### Web Application
```bash
cd evebank
npm install
npm run dev
```

### Desktop Applications
Pre-built applications are available in the `/desktop` folder:
- **macOS**: `EveBank-darwin-x64.app`
- **Windows**: `EveBank-win32-x64.exe`

### Mobile Applications
Mobile builds are available in the `/mobile-build` folder:
- **iOS**: `.ipa` file for App Store distribution
- **Android**: `.apk` file for direct installation

## 🏗️ Project Structure

```
EveBank/
├── evebank/              # Web Application (React + Vite)
│   ├── src/              # Source code
│   ├── public/           # Static assets
│   ├── dist/             # Production build
│   └── package.json      # Dependencies
├── desktop/              # Desktop Applications
│   ├── macos/            # macOS app bundle
│   └── windows/          # Windows executable
├── mobile/               # Mobile Source Code
│   ├── src/              # Cordova/PhoneGap source
│   ├── platforms/        # Platform-specific builds
│   └── config.xml        # Mobile app configuration
├── mobile-build/         # Ready-to-install mobile apps
│   ├── ios/              # iOS .ipa files
│   └── android/          # Android .apk files
├── supabase/             # Backend configuration
│   ├── functions/        # Edge functions
│   ├── migrations/       # Database migrations
│   └── tables/           # Table definitions
├── docs/                 # Documentation
└── screenshots/          # Application screenshots
```

## ✨ Features

### 🔐 Security & Authentication
- **Multi-Factor Authentication (MFA)**
- **Biometric Login** (Face ID, Touch ID, Fingerprint)
- **End-to-End Encryption**
- **Session Management**
- **Device Registration**

### 💰 Banking Services
- **Account Management** - View balances, statements, transaction history
- **Money Transfers** - Internal transfers, wire transfers, P2P payments
- **Bill Payments** - Schedule and manage recurring payments
- **Deposit Services** - Mobile check deposit, direct deposit setup
- **Investment Tracking** - Portfolio overview, market data

### 📱 Platform Features
- **Responsive Design** - Works seamlessly across all devices
- **Dark/Light Mode** - User preference settings
- **Real-time Notifications** - Transaction alerts and updates
- **Offline Capability** - View cached data when offline
- **Cross-platform Sync** - Data synchronization across all platforms

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **React Query** for state management
- **React Router** for navigation

### Backend
- **Supabase** for database and authentication
- **PostgreSQL** database
- **Edge Functions** for serverless logic
- **Real-time subscriptions**

### Mobile
- **Apache Cordova** for cross-platform mobile development
- **HTML5/CSS3/JavaScript** core technologies
- **Platform-specific plugins** for native features

### Desktop
- **Electron** framework for cross-platform desktop apps
- **Native OS integration**
- **Auto-updater support**

## 🔧 Development Setup

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Git

### Environment Variables
Create a `.env` file in the `evebank` directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Web Development
```bash
cd evebank
npm install
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
```

### Desktop Development
```bash
cd evebank
npm run electron:dev    # Development mode
npm run electron:build  # Build for current platform
```

### Mobile Development
```bash
cd mobile
cordova prepare
cordova run ios     # iOS simulator
cordova run android # Android emulator
```

## 📋 Available Scripts

### Web Application
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking

### Testing
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run test:coverage` - Generate coverage report

## 🚀 Deployment

### Web Deployment
The web application can be deployed to any static hosting service:
- Vercel
- Netlify  
- GitHub Pages
- AWS S3 + CloudFront

### Mobile App Stores
- **iOS**: Submit to Apple App Store
- **Android**: Publish to Google Play Store

### Desktop Distribution
- **macOS**: Distribute via Mac App Store or direct download
- **Windows**: Microsoft Store or direct download

## 📄 Documentation

Detailed documentation is available in the `/docs` folder:
- [API Documentation](docs/api.md)
- [Security Guide](docs/security.md)
- [Deployment Guide](docs/deployment.md)
- [Development Guide](docs/development.md)
- [Testing Guide](docs/testing.md)

## 🤝 Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Contact: markfleming196021@gmail.com

## 🎯 Roadmap

- [ ] Cryptocurrency integration
- [ ] Investment platform
- [ ] Business banking features
- [ ] Advanced analytics dashboard
- [ ] AI-powered financial insights

---

**EveBank** - Modern Banking for the Digital Age 🏦✨

Built with ❤️ by MARK FLEMING
