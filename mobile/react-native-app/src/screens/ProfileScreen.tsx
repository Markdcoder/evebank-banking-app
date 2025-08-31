import React from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {Text, Card, Button, List, Avatar} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../contexts/AuthContext';
import {theme, spacing, shadows} from '../styles/theme';

const ProfileScreen: React.FC = () => {
  const {user, profile, signOut} = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Avatar.Text
            size={80}
            label={profile?.full_name?.charAt(0) || 'U'}
            style={styles.avatar}
          />
          <Text style={styles.name}>
            {profile?.full_name || 'User'}
          </Text>
          <Text style={styles.email}>
            {user?.email}
          </Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Account Settings</Text>
            <List.Item
              title="Personal Information"
              description="Update your profile details"
              left={() => <List.Icon icon="account-edit" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
            <List.Item
              title="Security Settings"
              description="Manage passwords and biometrics"
              left={() => <List.Icon icon="security" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
            <List.Item
              title="Notifications"
              description="Customize your alerts"
              left={() => <List.Icon icon="bell" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Support</Text>
            <List.Item
              title="Help Center"
              description="Find answers to common questions"
              left={() => <List.Icon icon="help-circle" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
            <List.Item
              title="Contact Support"
              description="Get help from our team"
              left={() => <List.Icon icon="phone" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
            <List.Item
              title="About EveBank"
              description="App version and information"
              left={() => <List.Icon icon="information" />}
              right={() => <List.Icon icon="chevron-right" />}
            />
          </Card.Content>
        </Card>

        <View style={styles.signOutContainer}>
          <Button
            mode="outlined"
            onPress={handleSignOut}
            style={styles.signOutButton}
            buttonColor={theme.colors.error}
            textColor="#fff"
          >
            Sign Out
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: theme.colors.primary,
  },
  avatar: {
    backgroundColor: theme.colors.accent,
    marginBottom: spacing.md,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: spacing.xs,
  },
  email: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },
  card: {
    margin: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: spacing.sm,
  },
  signOutContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  signOutButton: {
    borderColor: theme.colors.error,
  },
});

export default ProfileScreen;