import * as Keychain from 'react-native-keychain';
import Config from 'react-native-config';

const KEYCHAIN_SERVICE = Config.KEYCHAIN_SERVICE || 'com.evebank.app';

interface Credentials {
  email: string;
  password: string;
}

class SecureStorageService {
  async storeCredentials(email: string, password: string): Promise<void> {
    try {
      await Keychain.setCredentials(
        KEYCHAIN_SERVICE,
        email,
        password,
        {
          accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY,
          accessGroup: undefined,
          securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
          storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTHENTICATION,
        }
      );
    } catch (error) {
      console.error('Error storing credentials:', error);
      throw error;
    }
  }

  async getCredentials(): Promise<Credentials | null> {
    try {
      const credentials = await Keychain.getCredentials(KEYCHAIN_SERVICE);
      
      if (credentials && credentials.username && credentials.password) {
        return {
          email: credentials.username,
          password: credentials.password,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error retrieving credentials:', error);
      return null;
    }
  }

  async clearCredentials(): Promise<void> {
    try {
      await Keychain.resetCredentials(KEYCHAIN_SERVICE);
    } catch (error) {
      console.error('Error clearing credentials:', error);
      throw error;
    }
  }

  async storeSecureData(key: string, data: string): Promise<void> {
    try {
      await Keychain.setCredentials(
        `${KEYCHAIN_SERVICE}_${key}`,
        'data',
        data
      );
    } catch (error) {
      console.error(`Error storing secure data for key ${key}:`, error);
      throw error;
    }
  }

  async getSecureData(key: string): Promise<string | null> {
    try {
      const result = await Keychain.getCredentials(`${KEYCHAIN_SERVICE}_${key}`);
      return result ? result.password : null;
    } catch (error) {
      console.error(`Error retrieving secure data for key ${key}:`, error);
      return null;
    }
  }

  async removeSecureData(key: string): Promise<void> {
    try {
      await Keychain.resetCredentials(`${KEYCHAIN_SERVICE}_${key}`);
    } catch (error) {
      console.error(`Error removing secure data for key ${key}:`, error);
      throw error;
    }
  }
}

export const secureStorage = new SecureStorageService();
export default secureStorage;