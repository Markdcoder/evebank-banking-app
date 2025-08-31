import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Text, ActivityIndicator} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {theme, spacing} from '../styles/theme';

const LoadingScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={styles.spinner}
        />
        <Text style={styles.loadingText}>Loading EveBank...</Text>
        <Text style={styles.subText}>Please wait while we prepare your banking experience</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  spinner: {
    marginBottom: spacing.lg,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.primary,
    marginBottom: spacing.sm,
  },
  subText: {
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default LoadingScreen;