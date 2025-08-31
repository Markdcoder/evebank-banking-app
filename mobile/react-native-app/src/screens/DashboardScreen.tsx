import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  FAB,
  Portal,
  List,
  Avatar,
  Badge,
} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {SafeAreaView} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import {useAuth} from '../contexts/AuthContext';
import {supabase, Account, Transaction, Notification, bankingAPI} from '../services/supabaseService';
import {theme, spacing, borderRadius, shadows} from '../styles/theme';
import {RootStackParamList} from '../navigation/AppNavigator';

type DashboardNavigationProp = StackNavigationProp<RootStackParamList>;

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<DashboardNavigationProp>();
  const {user, profile} = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [exchangeRates, setExchangeRates] = useState<any>({});

  const loadDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      await Promise.all([
        loadAccounts(),
        loadRecentTransactions(),
        loadNotifications(),
        loadExchangeRates(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load dashboard data',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const loadAccounts = async () => {
    const {data, error} = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', user?.id)
      .eq('is_active', true)
      .order('created_at', {ascending: false});

    if (error) {
      console.error('Error loading accounts:', error);
      return;
    }

    setAccounts(data || []);
  };

  const loadRecentTransactions = async () => {
    if (accounts.length === 0) {
      // Load accounts first if not available
      const {data: accountData} = await supabase
        .from('accounts')
        .select('id')
        .eq('user_id', user?.id)
        .eq('is_active', true);

      if (accountData && accountData.length > 0) {
        const accountIds = accountData.map(acc => acc.id);
        await loadTransactionsForAccounts(accountIds);
      }
    } else {
      const accountIds = accounts.map(acc => acc.id);
      await loadTransactionsForAccounts(accountIds);
    }
  };

  const loadTransactionsForAccounts = async (accountIds: string[]) => {
    const {data, error} = await supabase
      .from('transactions')
      .select('*')
      .in('account_id', accountIds)
      .order('created_at', {ascending: false})
      .limit(5);

    if (error) {
      console.error('Error loading transactions:', error);
      return;
    }

    setTransactions(data || []);
  };

  const loadNotifications = async () => {
    try {
      const result = await bankingAPI.getNotifications(user?.id || '');
      if (result.data) {
        setNotifications(result.data.slice(0, 3)); // Show only recent 3
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const loadExchangeRates = async () => {
    try {
      const result = await bankingAPI.getExchangeRates();
      if (result.data) {
        setExchangeRates(result.data);
      }
    } catch (error) {
      console.error('Error loading exchange rates:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDashboardData();
  }, [loadDashboardData]);

  const getTotalBalance = () => {
    return accounts.reduce((total, account) => {
      if (account.currency === 'USD') {
        return total + account.balance;
      }
      // Convert other currencies to USD
      const rate = exchangeRates[`${account.currency}_USD`] || 1;
      return total + (account.balance * rate);
    }, 0);
  };

  const getAccountIcon = (accountType: string) => {
    switch (accountType) {
      case 'checking':
        return 'account-balance-wallet';
      case 'savings':
        return 'savings';
      case 'investment':
        return 'trending-up';
      default:
        return 'account-balance';
    }
  };

  const getTransactionIcon = (transactionType: string) => {
    switch (transactionType) {
      case 'deposit':
        return 'add-circle';
      case 'withdrawal':
        return 'remove-circle';
      case 'transfer':
        return 'swap-horiz';
      case 'wire':
        return 'send';
      case 'bill_payment':
        return 'receipt';
      default:
        return 'payment';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}!
          </Text>
          <Text style={styles.totalBalanceLabel}>Total Balance</Text>
          <Text style={styles.totalBalance}>
            {formatCurrency(getTotalBalance())}
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('WireTransfer')}
            >
              <Icon name="send" size={24} color={theme.colors.primary} />
              <Text style={styles.quickActionText}>Wire Transfer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('BillPayment')}
            >
              <Icon name="receipt" size={24} color={theme.colors.primary} />
              <Text style={styles.quickActionText}>Pay Bills</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Transfer')}
            >
              <Icon name="swap-horiz" size={24} color={theme.colors.primary} />
              <Text style={styles.quickActionText}>Transfer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Deposit')}
            >
              <Icon name="add-circle" size={24} color={theme.colors.primary} />
              <Text style={styles.quickActionText}>Deposit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Accounts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Accounts</Text>
          {accounts.map((account) => (
            <Card key={account.id} style={styles.accountCard}>
              <Card.Content style={styles.accountCardContent}>
                <View style={styles.accountInfo}>
                  <Icon
                    name={getAccountIcon(account.account_type)}
                    size={24}
                    color={theme.colors.primary}
                  />
                  <View style={styles.accountDetails}>
                    <Text style={styles.accountType}>
                      {account.account_type.charAt(0).toUpperCase() +
                        account.account_type.slice(1)}
                    </Text>
                    <Text style={styles.accountNumber}>
                      ****{account.account_number.slice(-4)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.accountBalance}>
                  {formatCurrency(account.balance, account.currency)}
                </Text>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Button
              mode="text"
              onPress={() => navigation.navigate('Transactions')}
              compact
            >
              View All
            </Button>
          </View>
          {transactions.length > 0 ? (
            transactions.map((transaction) => (
              <List.Item
                key={transaction.id}
                title={transaction.description}
                description={formatDate(transaction.created_at)}
                left={() => (
                  <Avatar.Icon
                    size={40}
                    icon={getTransactionIcon(transaction.transaction_type)}
                    style={{
                      backgroundColor:
                        transaction.transaction_type === 'deposit'
                          ? theme.colors.success
                          : theme.colors.primary,
                    }}
                  />
                )}
                right={() => (
                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color:
                          transaction.transaction_type === 'deposit'
                            ? theme.colors.success
                            : theme.colors.error,
                      },
                    ]}
                  >
                    {transaction.transaction_type === 'deposit' ? '+' : '-'}
                    {formatCurrency(transaction.amount, transaction.currency)}
                  </Text>
                )}
                style={styles.transactionItem}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>No recent transactions</Text>
          )}
        </View>

        {/* Notifications */}
        {notifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Notifications</Text>
            {notifications.map((notification) => (
              <List.Item
                key={notification.id}
                title={notification.title}
                description={notification.message}
                left={() => (
                  <Avatar.Icon
                    size={40}
                    icon="notifications"
                    style={{backgroundColor: theme.colors.accent}}
                  />
                )}
                right={() =>
                  !notification.is_read ? (
                    <Badge style={{backgroundColor: theme.colors.error}} />
                  ) : null
                }
                style={styles.notificationItem}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <Portal>
        <FAB.Group
          open={fabOpen}
          visible
          icon={fabOpen ? 'close' : 'add'}
          actions={[
            {
              icon: 'send',
              label: 'Wire Transfer',
              onPress: () => navigation.navigate('WireTransfer'),
            },
            {
              icon: 'receipt',
              label: 'Pay Bill',
              onPress: () => navigation.navigate('BillPayment'),
            },
            {
              icon: 'swap-horiz',
              label: 'Transfer',
              onPress: () => navigation.navigate('Transfer'),
            },
            {
              icon: 'add-circle',
              label: 'Deposit',
              onPress: () => navigation.navigate('Deposit'),
            },
          ]}
          onStateChange={({open}) => setFabOpen(open)}
        />
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  welcomeSection: {
    backgroundColor: theme.colors.primary,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  welcomeText: {
    fontSize: 18,
    color: '#fff',
    marginBottom: spacing.sm,
  },
  totalBalanceLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  totalBalance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: spacing.md,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
    padding: spacing.sm,
  },
  quickActionText: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: theme.colors.text,
    textAlign: 'center',
  },
  accountCard: {
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  accountCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountDetails: {
    marginLeft: spacing.md,
  },
  accountType: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
  },
  accountNumber: {
    fontSize: 14,
    color: theme.colors.text,
    opacity: 0.7,
  },
  accountBalance: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  transactionItem: {
    backgroundColor: theme.colors.surface,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '500',
    alignSelf: 'center',
  },
  notificationItem: {
    backgroundColor: theme.colors.surface,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.text,
    opacity: 0.6,
    fontStyle: 'italic',
    padding: spacing.lg,
  },
});

export default DashboardScreen;