import ReactNativeBiometrics from 'react-native-biometrics';
import {Platform} from 'react-native';

const rnBiometrics = new ReactNativeBiometrics({
  allowDeviceCredentials: true,
});

export interface BiometricType {
  available: boolean;
  biometryType?: 'TouchID' | 'FaceID' | 'Biometrics' | null;
  error?: string;
}

class BiometricAuthService {
  async isSupported(): Promise<BiometricType> {
    try {
      const {available, biometryType, error} = await rnBiometrics.isSensorAvailable();
      
      return {
        available,
        biometryType,
        error,
      };
    } catch (error) {
      console.error('Biometric check failed:', error);
      return {
        available: false,
        error: 'Biometric check failed',
      };
    }
  }

  async authenticate(promptMessage: string = 'Authenticate to continue'): Promise<boolean> {
    try {
      const biometricCheck = await this.isSupported();
      
      if (!biometricCheck.available) {
        throw new Error(biometricCheck.error || 'Biometric authentication not available');
      }

      const {success, error} = await rnBiometrics.simplePrompt({
        promptMessage,
        cancelButtonText: 'Cancel',
        fallbackPromptMessage: 'Use device passcode',
      });

      if (error) {
        console.error('Biometric authentication error:', error);
        return false;
      }

      return success;
    } catch (error) {
      console.error('Authentication failed:', error);
      return false;
    }
  }

  async createKeys(): Promise<{publicKey: string; success: boolean}> {
    try {
      const {keysExist} = await rnBiometrics.keysExist();
      
      if (keysExist) {
        const {publicKey} = await rnBiometrics.getPublicKey();
        return {publicKey, success: true};
      } else {
        const {publicKey, success} = await rnBiometrics.createKeys();
        return {publicKey, success};
      }
    } catch (error) {
      console.error('Error creating biometric keys:', error);
      return {publicKey: '', success: false};
    }
  }

  async deleteKeys(): Promise<boolean> {
    try {
      const {success} = await rnBiometrics.deleteKeys();
      return success;
    } catch (error) {
      console.error('Error deleting biometric keys:', error);
      return false;
    }
  }

  async createSignature(
    promptMessage: string,
    payload: string
  ): Promise<{success: boolean; signature?: string; error?: string}> {
    try {
      const {success, signature, error} = await rnBiometrics.createSignature({
        promptMessage,
        payload,
        cancelButtonText: 'Cancel',
      });

      return {success, signature, error};
    } catch (error) {
      console.error('Error creating biometric signature:', error);
      return {success: false, error: 'Failed to create signature'};
    }
  }

  getBiometricTypeString(biometryType?: string | null): string {
    switch (biometryType) {
      case 'TouchID':
        return 'Touch ID';
      case 'FaceID':
        return 'Face ID';
      case 'Biometrics':
        return Platform.OS === 'android' ? 'Fingerprint' : 'Biometric';
      default:
        return 'Biometric';
    }
  }

  getPromptMessage(biometryType?: string | null): string {
    const typeString = this.getBiometricTypeString(biometryType);
    return `Use ${typeString} to access EveBank`;
  }
}

export const biometricAuth = new BiometricAuthService();
export default biometricAuth;