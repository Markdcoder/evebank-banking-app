import React, {useState} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Checkbox,
  ActivityIndicator,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {SafeAreaView} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import {useAuth} from '../contexts/AuthContext';
import {theme, spacing, borderRadius, shadows} from '../styles/theme';

const LoginScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {signIn, signUp, signInWithBiometric, enableBiometric} = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await signIn(email, password, rememberDevice);
      
      if (result.error) {
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: result.error.message || 'Invalid credentials',
        });
      } else {
        if (rememberDevice) {
          await enableBiometric();
        }
        Toast.show({
          type: 'success',
          text1: 'Welcome!',
          text2: 'Successfully logged in to EveBank',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !fullName || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields',
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Passwords do not match',
      });
      return;
    }

    if (password.length < 6) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Password must be at least 6 characters',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await signUp(email, password, fullName);
      
      if (result.error) {
        Toast.show({
          type: 'error',
          text1: 'Registration Failed',
          text2: result.error.message || 'Unable to create account',
        });
      } else {
        Toast.show({
          type: 'success',
          text1: 'Welcome to EveBank!',
          text2: 'Your account has been created successfully',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const success = await signInWithBiometric();
      if (!success) {
        Toast.show({
          type: 'error',
          text1: 'Authentication Failed',
          text2: 'Please try again or use password',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Biometric authentication not available',
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.appName}>EveBank</Text>
            <Text style={styles.tagline}>Premium Digital Banking</Text>
          </View>

          {/* Login/Register Card */}
          <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <Text style={styles.cardTitle}>
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </Text>
              <Text style={styles.cardSubtitle}>
                {isLogin
                  ? 'Sign in to access your account'
                  : 'Join EveBank today'}
              </Text>

              {/* Sign Up Fields */}
              {!isLogin && (
                <TextInput
                  label="Full Name"
                  value={fullName}
                  onChangeText={setFullName}
                  mode="outlined"
                  style={styles.input}
                  left={<TextInput.Icon icon="account" />}
                  disabled={loading}
                />
              )}

              {/* Email Input */}
              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                left={<TextInput.Icon icon="email" />}
                disabled={loading}
              />

              {/* Password Input */}
              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showPassword}
                left={<TextInput.Icon icon="lock" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                disabled={loading}
              />

              {/* Confirm Password for Sign Up */}
              {!isLogin && (
                <TextInput
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  mode="outlined"
                  style={styles.input}
                  secureTextEntry={!showPassword}
                  left={<TextInput.Icon icon="lock-check" />}
                  disabled={loading}
                />
              )}

              {/* Remember Device Checkbox */}
              {isLogin && (
                <View style={styles.checkboxContainer}>
                  <Checkbox
                    status={rememberDevice ? 'checked' : 'unchecked'}
                    onPress={() => setRememberDevice(!rememberDevice)}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.checkboxLabel}>
                    Enable biometric login
                  </Text>
                </View>
              )}

              {/* Main Action Button */}
              <Button
                mode="contained"
                onPress={isLogin ? handleLogin : handleSignUp}
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
                loading={loading}
                disabled={loading}
              >
                {isLogin ? 'Sign In' : 'Create Account'}
              </Button>

              {/* Biometric Login Button */}
              {isLogin && (
                <Button
                  mode="outlined"
                  onPress={handleBiometricLogin}
                  style={styles.biometricButton}
                  icon={({size, color}) => (
                    <Icon name="fingerprint" size={size} color={color} />
                  )}
                  disabled={loading}
                >
                  Use Biometric
                </Button>
              )}

              {/* Switch Mode Button */}
              <Button
                mode="text"
                onPress={() => {
                  setIsLogin(!isLogin);
                  setEmail('');
                  setPassword('');
                  setFullName('');
                  setConfirmPassword('');
                  setRememberDevice(false);
                }}
                style={styles.switchButton}
                disabled={loading}
              >
                {isLogin
                  ? "Don't have an account? Sign Up"
                  : 'Already have an account? Sign In'}
              </Button>
            </Card.Content>
          </Card>

          {/* Security Features */}
          <View style={styles.securitySection}>
            <View style={styles.securityItem}>
              <Icon name="security" size={20} color={theme.colors.primary} />
              <Text style={styles.securityText}>Bank-Grade Security</Text>
            </View>
            <View style={styles.securityItem}>
              <Icon name="verified-user" size={20} color={theme.colors.primary} />
              <Text style={styles.securityText}>FDIC Insured</Text>
            </View>
            <View style={styles.securityItem}>
              <Icon name="https" size={20} color={theme.colors.primary} />
              <Text style={styles.securityText}>256-bit Encryption</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.md,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: spacing.sm,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: 16,
    color: theme.colors.text,
    opacity: 0.7,
  },
  card: {
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  cardContent: {
    padding: spacing.lg,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
    opacity: 0.7,
  },
  input: {
    marginBottom: spacing.md,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  checkboxLabel: {
    marginLeft: spacing.sm,
    fontSize: 14,
    color: theme.colors.text,
  },
  actionButton: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
  },
  actionButtonContent: {
    height: 48,
  },
  biometricButton: {
    marginBottom: spacing.md,
    borderColor: theme.colors.primary,
  },
  switchButton: {
    marginTop: spacing.sm,
  },
  securitySection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  securityItem: {
    alignItems: 'center',
    flex: 1,
  },
  securityText: {
    fontSize: 12,
    color: theme.colors.text,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});

export default LoginScreen;