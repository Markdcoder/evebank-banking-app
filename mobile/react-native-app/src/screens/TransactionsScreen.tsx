import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Text, Card, Button} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {theme, spacing} from '../styles/theme';

const TransactionsScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>Transaction History</Text>
            <Text style={styles.description}>
              View all your banking transactions, filter by date, and track your spending patterns.
            </Text>
            <Text style={styles.note}>
              This screen will include:
              {"\n"}• Complete transaction history
              {"\n"}• Search and filter capabilities
              {"\n"}• Transaction details and receipts
              {"\n"}• Export functionality
              {"\n"}• Spending analytics
            </Text>
          </Card.Content>
        </Card>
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
    padding: spacing.md,
    justifyContent: 'center',
  },
  card: {
    padding: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
    lineHeight: 24,
  },
  note: {
    fontSize: 14,
    color: theme.colors.text,
    opacity: 0.8,
    lineHeight: 20,
  },
});

export default TransactionsScreen;