# EveBank Desktop Application

Professional banking desktop application built with Electron, wrapping the EveBank React web application for native macOS and Windows experience.

## Features

### Desktop Integration
- **Native Window Management**: Professional window chrome with proper minimize/maximize/close behavior
- **System Tray Integration**: Minimize to tray with context menu for quick access
- **Native Notifications**: System notifications for banking alerts and updates
- **Keyboard Shortcuts**: Full keyboard navigation support for banking operations
- **Auto-Updater**: Seamless updates with built-in update mechanism

### Banking Features
- **Multi-Currency Banking**: Support for multiple currencies with real-time exchange rates
- **Wire Transfers**: Secure international and domestic wire transfers
- **Bill Payments**: Comprehensive bill payment system with payee management
- **Account Transfers**: Quick transfers between accounts
- **Transaction History**: Complete transaction tracking and history
- **Profile Management**: User profile and preferences management
- **Secure Authentication**: Integration with Supabase authentication

### Security & Performance
- **Context Isolation**: Secure renderer process with context isolation
- **No Node Integration**: Renderer process runs without Node.js access
- **Preload Security**: Secure IPC communication through preload scripts
- **Offline Capability**: Local storage for offline account viewing
- **Auto-Save**: Automatic saving of user preferences and window state

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- For building:
  - macOS: Xcode Command Line Tools
  - Windows: Visual Studio Build Tools

### Development Setup

1. **Clone and Navigate**
   ```bash
   cd /workspace/EveBank/desktop
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Copy Web App Assets**
   ```bash
   npm run copy-assets
   ```

4. **Start Development**
   ```bash
   npm run dev
   ```

### Building for Production

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Package for Current Platform**
   ```bash
   npm run pack
   ```

3. **Create Distributables**
   ```bash
   # For current platform
   npm run dist
   
   # For macOS
   npm run dist:mac
   
   # For Windows
   npm run dist:win
   
   # For all platforms
   npm run dist:all
   ```

## Distribution Packages

### macOS
- **DMG Installer**: Professional drag-and-drop installer
- **ZIP Archive**: Portable application bundle
- **Universal Binary**: Supports both Intel and Apple Silicon Macs
- **Code Signing**: Ready for notarization (requires Apple Developer account)

### Windows
- **NSIS Installer**: Professional Windows installer with options
- **Portable Executable**: Standalone portable application
- **Auto-Updater Support**: Built-in update mechanism
- **Code Signing**: Ready for certificate signing

## Architecture

### File Structure
```
desktop/
├── src/
│   ├── main.ts          # Electron main process
│   ├── preload.ts       # Preload script for security
│   └── renderer/        # EveBank React app (copied from build)
├── build/               # Build configuration and assets
│   ├── entitlements.plist  # macOS entitlements
│   ├── icon.icns           # macOS icon
│   ├── icon.ico            # Windows icon
│   └── icon.png            # Linux icon
├── assets/              # Runtime assets
├── dist/               # Built packages
└── package.json        # Dependencies and build config
```

### Main Process (main.ts)
- Window management and lifecycle
- System tray integration
- Application menu creation
- Auto-updater setup
- IPC communication handling
- Security policies

### Preload Script (preload.ts)
- Secure API exposure to renderer
- IPC communication bridge
- Platform detection
- Storage operations

### Renderer Process
- EveBank React application
- Secure communication with main process
- Desktop-specific enhancements

## Desktop Features

### System Tray
- **Always Available**: App remains accessible even when window is closed
- **Quick Actions**: Direct access to dashboard, transactions, and notifications
- **Context Menu**: Full feature access from tray
- **Visual Indicators**: Notification badges and status updates

### Keyboard Shortcuts
- `Cmd/Ctrl + N`: New Transaction
- `Cmd/Ctrl + T`: Quick Transfer
- `Cmd/Ctrl + B`: Pay Bills
- `Cmd/Ctrl + W`: Wire Transfer
- `Cmd/Ctrl + D`: Deposit
- `Cmd/Ctrl + E`: Export Transactions
- `Cmd/Ctrl + 1`: Dashboard
- `Cmd/Ctrl + 2`: Transactions
- `Cmd/Ctrl + 3`: Profile

### Native Menus
- **Application Menu**: Standard platform menus (File, Edit, View, etc.)
- **Context Menus**: Right-click context menus
- **Tray Menu**: System tray context menu
- **Touch Bar**: macOS Touch Bar support (when available)

### Notifications
- **Transaction Alerts**: Real-time transaction notifications
- **Security Alerts**: Account security notifications
- **System Updates**: App update notifications
- **Banking Reminders**: Bill payment and transfer reminders

## Security

### Electron Security Best Practices
- **Context Isolation**: Enabled for secure renderer processes
- **Node Integration**: Disabled in renderer for security
- **Web Security**: Enabled to prevent XSS attacks
- **Secure Defaults**: All security features enabled by default

### Banking Security
- **Supabase Integration**: Secure authentication and data handling
- **HTTPS Only**: All network communication over HTTPS
- **Local Storage**: Secure local storage for offline capabilities
- **Session Management**: Automatic session timeout and cleanup

## Offline Capabilities

### Cached Data
- Account balances (last known state)
- Recent transaction history
- User profile information
- Application preferences

### Offline Features
- View account information
- Browse transaction history
- Access user profile
- Use application settings

### Online Requirements
- New transactions
- Real-time balance updates
- Wire transfers
- Bill payments
- Authentication

## Updates

### Auto-Updater
- **Background Downloads**: Updates download automatically
- **User Notification**: Users are informed of available updates
- **Restart Required**: Updates applied on application restart
- **Rollback Support**: Automatic rollback on update failure

### Update Process
1. Check for updates on app startup
2. Download updates in background
3. Notify user when update is ready
4. Install update on user consent or app restart

## Troubleshooting

### Common Issues

**App Won't Start**
- Check that all dependencies are installed
- Verify the React app is built in the correct location
- Check console for error messages

**Build Failures**
- Ensure platform-specific build tools are installed
- Check that all assets are present
- Verify package.json configuration

**Update Issues**
- Check internet connection
- Verify update server accessibility
- Clear application cache

### Development Debugging

1. **Enable Developer Tools**
   ```bash
   # In development
   npm run dev
   # Press Cmd/Ctrl + Shift + I to open DevTools
   ```

2. **Check Main Process Logs**
   ```bash
   # Console output shows main process logs
   npm run dev
   ```

3. **Inspect Renderer Process**
   - Use standard web debugging tools
   - React DevTools available in development
   - Console logging available

## Support

For technical support and questions:
- Check this README for common solutions
- Review the EveBank web application documentation
- Check Electron documentation for platform-specific issues

## License

Copyright © 2025 EveBank. All rights reserved.
