# EveBank - Premier Digital Banking Platform

> A sophisticated, Chase Bank-quality digital banking application built with modern web technologies and professional-grade security standards.

## Overview

EveBank is a comprehensive digital banking platform that provides users with a premium banking experience featuring multi-account management, wire transfers, bill payments, multi-currency support, and real-time notifications. Built with React, TypeScript, and Supabase, EveBank delivers enterprise-grade functionality with an elegant, user-friendly interface.

## Key Features

### Core Banking Functions
- **Multi-Account Management**: Create and manage multiple bank accounts with different currencies
- **Wire Transfers**: Secure domestic and international wire transfer capabilities
- **Bill Payment System**: Pay bills directly from your accounts with real-time processing
- **Account Transfers**: Transfer funds between your own accounts instantly
- **Deposit Management**: Process deposits with transaction tracking
- **Transaction History**: Complete audit trail of all banking activities

### Advanced Features
- **Multi-Currency Support**: Real-time exchange rates with country flag indicators
- **Real-Time Notifications**: Instant alerts for all account activities
- **Professional Dashboard**: Chase Bank-style interface with premium design aesthetics
- **Profile Management**: Comprehensive user profile and account settings
- **Secure Authentication**: Enterprise-grade security with Supabase Auth
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

### User Experience
- **Premium Visual Design**: Professional navy blue and gold color scheme
- **Intuitive Interface**: Clean, sophisticated layout with smooth animations
- **Accessibility**: WCAG compliant design for all users
- **Performance Optimized**: Fast loading times and responsive interactions

## Technology Stack

### Frontend
- **React 18.3+** - Modern UI library with hooks and context
- **TypeScript** - Type-safe development with full IntelliSense
- **Vite** - Fast development server and build tool
- **TailwindCSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icon library

### Desktop Application
- **Electron** - Cross-platform desktop app framework
- **Native Integration** - System tray, notifications, and menus
- **Auto-Updater** - Seamless application updates
- **Security** - Context isolation and secure IPC communication

### Backend & Infrastructure
- **Supabase** - Backend-as-a-Service with PostgreSQL
- **PostgreSQL** - Robust relational database
- **Supabase Auth** - Authentication and user management
- **Supabase Storage** - File storage for profile pictures
- **Edge Functions** - Serverless Deno functions for business logic

### Development Tools
- **ESLint** - Code quality and consistency
- **PNPM** - Fast, efficient package manager
- **PostCSS** - CSS processing and optimization

## Quick Start

### Prerequisites
- Node.js 18+ installed
- PNPM package manager
- Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd EveBank
   ```

2. **Install dependencies**
   ```bash
   cd evebank
   pnpm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

4. **Database Setup**
   ```bash
   # Deploy database schema
   cd ../supabase
   npx supabase db push
   
   # Deploy Edge Functions
   npx supabase functions deploy
   ```

5. **Start Development Server**
   ```bash
   cd ../evebank
   pnpm dev
   ```

   The application will be available at `http://localhost:5173`

## Desktop Application

### Quick Start (Desktop)

1. **Download Desktop App**
   - **macOS**: Download `EveBank.dmg` from releases
   - **Windows**: Download `EveBank Setup.exe` from releases

2. **Install & Run**
   - **macOS**: Open DMG and drag EveBank to Applications
   - **Windows**: Run the installer and follow setup wizard

### Build Desktop App (Development)

1. **Prerequisites**
   ```bash
   # Install Node.js 18+ and npm
   npm install -g electron-builder
   ```

2. **Build Desktop App**
   ```bash
   cd desktop
   npm install
   npm run build
   
   # Package for distribution
   npm run dist:mac    # macOS .dmg
   npm run dist:win    # Windows .exe
   npm run dist:all    # All platforms
   ```

### Desktop Features
- **Native Experience**: System tray, notifications, keyboard shortcuts
- **Offline Support**: View account data without internet connection
- **Auto-Updates**: Automatic application updates
- **Multi-Platform**: macOS (Universal), Windows (x64), Linux (AppImage)
- **Security**: Context isolation and secure communication

## Project Structure

```
EveBank/
├── README.md                 # This file
├── .env.example             # Environment variables template
├── deployment.md            # Deployment guide
├── CONTRIBUTING.md          # Contribution guidelines
├── evebank/                # React web application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Main application pages
│   │   ├── contexts/      # React contexts for state management
│   │   ├── lib/           # Utilities and configurations
│   │   └── hooks/         # Custom React hooks
│   ├── public/            # Static assets
│   └── package.json       # Dependencies and scripts
├── desktop/              # Desktop application (Electron)
│   ├── src/              # Electron main and preload scripts
│   ├── build-scripts/    # Build automation
│   ├── assets/          # Desktop app icons and resources
│   └── README.md        # Desktop app documentation
├── supabase/              # Backend functions and database
│   ├── functions/         # Edge Functions
│   ├── migrations/        # Database migrations
│   └── tables/           # Database schema
├── mobile/               # Mobile app source
├── docs/                 # Additional documentation
└── screenshots/          # Application screenshots
```

## API Documentation

### Edge Functions

EveBank uses Supabase Edge Functions for secure backend operations:

- **`register-user`**: User registration with profile creation
- **`process-wire-transfer`**: Secure wire transfer processing
- **`process-bill-payment`**: Bill payment processing
- **`process-account-transfer`**: Transfer between user accounts
- **`process-deposit`**: Deposit processing and account updates
- **`get-exchange-rates`**: Real-time currency exchange rates
- **`get-notifications`**: User notification management
- **`manage-profile`**: User profile updates

### Database Schema

#### Core Tables
- **`users`**: User authentication and basic information
- **`profiles`**: Extended user profile data
- **`accounts`**: Bank account information and balances
- **`transactions`**: Transaction history and details
- **`notifications`**: User notification system

#### Relationships
- Users can have multiple accounts
- Accounts contain transaction history
- Users receive notifications for all activities

## Live Demo

**Production URL**: https://1m5mk6dxfr2c.space.minimax.io

### Test Account
To explore the application, you can create a test account or use the demo credentials:
- Email: demo@evebank.com
- Password: DemoPassword123!

## Deployment

See [deployment.md](deployment.md) for detailed deployment instructions including:
- Supabase project setup
- Environment configuration
- Database migration
- Edge Functions deployment
- Frontend deployment to various platforms

## Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Development setup
- Coding standards
- Pull request process
- Issue reporting guidelines

## Security

EveBank implements enterprise-grade security measures:
- **Authentication**: Supabase Auth with JWT tokens
- **Authorization**: Row Level Security (RLS) on all database tables
- **Data Encryption**: All sensitive data encrypted at rest and in transit
- **HTTPS**: All communications secured with SSL/TLS
- **Input Validation**: Comprehensive input sanitization and validation

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in this repository
- Check the [docs/](docs/) folder for additional documentation
- Review the deployment guide for setup assistance

---

**EveBank** - Banking reimagined with modern technology and premium design.