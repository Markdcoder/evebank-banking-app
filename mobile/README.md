# EveBank Mobile Apps

This directory contains the mobile application implementations for EveBank banking platform.

## Mobile App Structure

```
mobile/
├── README.md                 # This file
├── react-native-app/         # React Native application source
│   ├── App.tsx              # Main app component
│   ├── package.json         # Dependencies and scripts
│   ├── metro.config.js      # Metro bundler configuration
│   ├── babel.config.js      # Babel configuration
│   ├── tsconfig.json        # TypeScript configuration
│   ├── src/                 # Source code
│   │   ├── components/      # Mobile-optimized components
│   │   ├── screens/         # Mobile screens (pages)
│   │   ├── navigation/      # Navigation configuration
│   │   ├── services/        # API services and utilities
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   ├── android/             # Android-specific code
│   └── ios/                 # iOS-specific code
├── ios/                     # iOS build configurations
├── android/                 # Android build configurations
├── shared/                  # Shared utilities and types
└── docs/                    # Mobile app documentation
```

## Features

### Core Banking Features (Mobile Optimized)
- **Touch-Friendly Interface**: Optimized for mobile interactions
- **Biometric Authentication**: Face ID, Touch ID, Fingerprint
- **Push Notifications**: Real-time transaction and security alerts
- **Offline Capabilities**: Essential features work without internet
- **Mobile-Specific Security**: Enhanced security for mobile devices
- **Quick Actions**: Fast access to common banking operations

### Banking Functions
- Account management with swipe gestures
- Mobile-optimized wire transfers
- Quick bill payments with saved payees
- Account transfers with drag-and-drop interface
- Mobile deposit capture (future enhancement)
- Transaction history with search and filters
- Multi-currency support with real-time rates

### Mobile-Specific Enhancements
- **Responsive Design**: Adapts to all screen sizes (phones, tablets)
- **Gesture Navigation**: Swipe, pinch, and tap interactions
- **Camera Integration**: QR code scanning for payments
- **Contacts Integration**: Send money to contacts
- **Location Services**: Find nearby ATMs and branches
- **Dark Mode Support**: System-aware theme switching

## Technology Stack

### React Native Framework
- **React Native 0.73+**: Cross-platform mobile development
- **TypeScript**: Type-safe development
- **React Navigation 6**: Navigation and routing
- **React Native Reanimated 3**: Smooth animations
- **React Native Gesture Handler**: Touch interactions

### State Management
- **Zustand**: Lightweight state management
- **React Query**: Server state management
- **React Context**: Authentication and app state

### UI Components
- **React Native Elements**: UI component library
- **React Native Vector Icons**: Icon library
- **React Native Paper**: Material Design components
- **Lottie React Native**: Advanced animations

### Mobile Services
- **React Native Keychain**: Secure credential storage
- **React Native Biometrics**: Biometric authentication
- **React Native Push Notifications**: Push notification handling
- **React Native Camera**: Camera and QR code scanning
- **React Native Geolocation**: Location services

### Development Tools
- **Metro**: JavaScript bundler for React Native
- **Flipper**: Mobile app debugger
- **Reactotron**: Development debugging tool
- **ESLint + Prettier**: Code formatting and linting

## Setup Instructions

### Prerequisites
- Node.js 20+
- React Native CLI
- Xcode (for iOS development)
- Android Studio (for Android development)
- Java 17+
- Cocoapods (for iOS dependencies)

### Installation

1. **Clone and Setup**
   ```bash
   cd EveBank/mobile/react-native-app
   npm install
   cd ios && pod install && cd ..
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Add your Supabase credentials
   ```

3. **Run iOS App**
   ```bash
   npx react-native run-ios
   # or
   npm run ios
   ```

4. **Run Android App**
   ```bash
   npx react-native run-android
   # or
   npm run android
   ```

## Build and Deployment

### iOS Build (.ipa)

1. **Development Build**
   ```bash
   npx react-native run-ios --configuration Release
   ```

2. **App Store Build**
   ```bash
   cd ios
   xcodebuild -workspace EveBank.xcworkspace \
     -scheme EveBank \
     -configuration Release \
     -archivePath EveBank.xcarchive \
     archive
   ```

3. **Export IPA**
   ```bash
   xcodebuild -exportArchive \
     -archivePath EveBank.xcarchive \
     -exportPath . \
     -exportOptionsPlist ExportOptions.plist
   ```

### Android Build (.apk/.aab)

1. **Debug APK**
   ```bash
   cd android
   ./gradlew assembleDebug
   ```

2. **Release APK**
   ```bash
   ./gradlew assembleRelease
   ```

3. **App Bundle (AAB) for Play Store**
   ```bash
   ./gradlew bundleRelease
   ```

## Mobile-Specific Features

### Biometric Authentication
```typescript
import TouchID from 'react-native-touch-id';

const authenticateWithBiometrics = async () => {
  try {
    const biometryType = await TouchID.isSupported();
    if (biometryType) {
      await TouchID.authenticate('Authenticate to access EveBank');
      return true;
    }
  } catch (error) {
    console.error('Biometric authentication failed:', error);
    return false;
  }
};
```

### Push Notifications
```typescript
import PushNotification from 'react-native-push-notification';

const setupPushNotifications = () => {
  PushNotification.configure({
    onNotification: function(notification) {
      // Handle notification
    },
    requestPermissions: Platform.OS === 'ios',
  });
};
```

### Camera Integration
```typescript
import {RNCamera} from 'react-native-camera';

const QRCodeScanner = () => {
  const onBarCodeRead = (scanResult) => {
    // Process QR code for payments
  };

  return (
    <RNCamera
      type={RNCamera.Constants.Type.back}
      onBarCodeRead={onBarCodeRead}
      barCodeTypes={[RNCamera.Constants.BarCodeType.qr]}
    />
  );
};
```

## Screen Adaptations from Web App

### Login Screen (Mobile)
- Touch-optimized form inputs
- Biometric login option
- Remember device functionality
- Mobile-specific validation

### Dashboard (Mobile)
- Card-based layout for accounts
- Swipe gestures for navigation
- Pull-to-refresh functionality
- Bottom tab navigation

### Transactions (Mobile)
- Infinite scroll for transaction history
- Swipe actions for transaction details
- Filter and search optimization
- Mobile-friendly date pickers

## Security Considerations

### Mobile Security Features
- **Keychain/Keystore Storage**: Secure credential storage
- **Certificate Pinning**: Prevent man-in-the-middle attacks
- **Root/Jailbreak Detection**: Enhanced security checks
- **App Backgrounding Protection**: Hide sensitive data when backgrounded
- **Biometric Lock**: Require biometric authentication

### Implementation
```typescript
// Secure storage
import * as Keychain from 'react-native-keychain';

const storeCredentials = async (username: string, password: string) => {
  await Keychain.setCredentials('EveBank', username, password);
};

const getCredentials = async () => {
  const credentials = await Keychain.getCredentials('EveBank');
  return credentials;
};
```

## Performance Optimization

### React Native Performance
- **Image Optimization**: Use WebP format and lazy loading
- **List Optimization**: Use FlatList for large datasets
- **Bundle Splitting**: Code splitting for faster startup
- **Memory Management**: Proper cleanup of resources

### Network Optimization
- **API Caching**: Cache frequently accessed data
- **Offline Support**: Essential features work offline
- **Request Batching**: Combine multiple API calls
- **Image Caching**: Cache images for better performance

## Testing Strategy

### Testing Framework
- **Jest**: Unit testing
- **Detox**: End-to-end testing
- **React Native Testing Library**: Component testing
- **Maestro**: Mobile UI testing

### Test Coverage
- Authentication flows
- Banking transactions
- Security features
- Offline functionality
- Performance testing

## App Store Guidelines

### iOS App Store
- Follow Apple Human Interface Guidelines
- Implement Apple Pay integration
- Use iOS design patterns
- Handle App Store review guidelines

### Google Play Store
- Follow Material Design guidelines
- Implement Google Pay integration
- Use Android design patterns
- Handle Play Store policies

## Maintenance and Updates

### Over-the-Air Updates
- **CodePush**: Push updates without app store approval
- **Feature Flags**: Gradual feature rollout
- **A/B Testing**: Test different features

### Monitoring
- **Crashlytics**: Crash reporting
- **Analytics**: User behavior tracking
- **Performance Monitoring**: App performance metrics
- **Security Monitoring**: Security event tracking

---

**Note**: This mobile app implementation requires Node.js 20+ and appropriate development tools. The structure provides a complete framework for building both iOS and Android applications while maintaining the premium EveBank branding and functionality.