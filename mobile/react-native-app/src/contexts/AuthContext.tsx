import React, {createContext, useContext, useEffect, useState, ReactNode} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {supabase} from '../services/supabaseService';
import {User, Session} from '@supabase/supabase-js';
import {secureStorage} from '../services/secureStorageService';
import {biometricAuth} from '../services/biometricService';

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string, useBiometric?: boolean) => Promise<{user: User} | {error: any}>;
  signUp: (email: string, password: string, fullName: string) => Promise<{user: User} | {error: any}>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{data: UserProfile} | {error: any}>;
  enableBiometric: () => Promise<boolean>;
  signInWithBiometric: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({children}) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      try {
        const {data: {session}, error} = await supabase.auth.getSession();
        if (error) {
          console.error('Error getting session:', error);
        } else if (session) {
          setSession(session);
          setUser(session.user);
          await loadUserProfile(session.user.id);
        }
      } catch (error) {
        console.error('Session error:', error);
      } finally {
        setLoading(false);
      }
    };

    getSession();

    // Listen for auth changes
    const {data: {subscription}} = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const {data, error} = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Profile loading error:', error);
    }
  };

  const signIn = async (email: string, password: string, useBiometric: boolean = false) => {
    try {
      setLoading(true);
      
      const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return {error};
      }

      // Store credentials for biometric auth if enabled
      if (useBiometric && data.user) {
        await secureStorage.storeCredentials(email, password);
      }

      return {user: data.user};
    } catch (error) {
      return {error};
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      setLoading(true);

      // Use the register-user edge function for consistent registration
      const response = await fetch(`${process.env.SUPABASE_URL}/functions/v1/register-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
        }),
      });

      const result = await response.json();
      
      if (result.error) {
        return {error: result.error};
      }

      // Sign in the newly created user
      return await signIn(email, password);
    } catch (error) {
      return {error};
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      
      // Clear stored credentials
      await secureStorage.clearCredentials();
      
      setUser(null);
      setProfile(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) {
      return {error: 'No user logged in'};
    }

    try {
      const {data, error} = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        return {error};
      }

      setProfile(data);
      return {data};
    } catch (error) {
      return {error};
    }
  };

  const enableBiometric = async (): Promise<boolean> => {
    try {
      const isSupported = await biometricAuth.isSupported();
      if (isSupported) {
        await AsyncStorage.setItem('biometric_enabled', 'true');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Enable biometric error:', error);
      return false;
    }
  };

  const signInWithBiometric = async (): Promise<boolean> => {
    try {
      const isEnabled = await AsyncStorage.getItem('biometric_enabled');
      if (isEnabled !== 'true') {
        return false;
      }

      const authenticated = await biometricAuth.authenticate('Access your EveBank account');
      if (authenticated) {
        const credentials = await secureStorage.getCredentials();
        if (credentials) {
          const result = await signIn(credentials.email, credentials.password);
          return !result.error;
        }
      }
      return false;
    } catch (error) {
      console.error('Biometric sign in error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
    enableBiometric,
    signInWithBiometric,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};