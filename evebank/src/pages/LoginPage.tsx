import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle, User, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import EveBankLogo from '../components/EveBank-logo';

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else {
        // Use our new registration endpoint
        const { data, error } = await supabase.functions.invoke('register-user', {
          body: {
            email: email.trim(),
            password: password,
            firstName: firstName.trim(),
            lastName: lastName.trim()
          }
        });

        if (error) {
          throw new Error(error.message || 'Registration failed');
        }

        if (data?.success) {
          setSuccess('Account created successfully! Please sign in.');
          setIsLogin(true);
          setPassword('');
        } else {
          throw new Error('Registration failed');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50 flex items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-navy/5 via-transparent to-gold-500/5"></div>
      <div className="absolute inset-0 opacity-30">
        <div className="w-full h-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23001f3f' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='1'%3E%3C/circle%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat'
        }}></div>
      </div>
      
      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* EveBank Premium Header */}
        <div className="text-center animate-slide-up">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-navy to-gold-500 rounded-full blur-xl opacity-20 animate-pulse-glow"></div>
              <EveBankLogo size="xl" showText={false} />
            </div>
          </div>
          <h1 className="text-5xl font-black text-primary-navy tracking-tight">
            EveBank
          </h1>
          <p className="mt-3 text-lg text-gray-600 font-medium">
            Premier Digital Banking
          </p>
          <div className="mt-4 flex items-center justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Shield className="h-4 w-4" />
              <span>Bank-Grade Security</span>
            </div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <div className="flex items-center space-x-1">
              <CheckCircle className="h-4 w-4" />
              <span>FDIC Insured</span>
            </div>
          </div>
        </div>

        {/* Premium Login/Register Form */}
        <div className="evebank-card animate-slide-up">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-primary-navy mb-2">
              {isLogin ? 'Welcome Back' : 'Join EveBank'}
            </h2>
            <p className="text-gray-600 text-lg">
              {isLogin ? 'Access your secure banking portal' : 'Create your premium banking account'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-5 bg-red-50 border-2 border-red-200 rounded-xl flex items-start space-x-3">
              <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-red-800 font-semibold">Authentication Error</h4>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-5 bg-green-50 border-2 border-green-200 rounded-xl flex items-start space-x-3">
              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-green-800 font-semibold">Success!</h4>
                <p className="text-green-700 text-sm mt-1">{success}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Fields for Registration */}
            {!isLogin && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-semibold text-gray-800 mb-3">
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="firstName"
                      type="text"
                      required={!isLogin}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="evebank-input pl-12"
                      placeholder="First name"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-semibold text-gray-800 mb-3">
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="lastName"
                      type="text"
                      required={!isLogin}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="evebank-input pl-12"
                      placeholder="Last name"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-3">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="evebank-input pl-12"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-800 mb-3">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="evebank-input pl-12 pr-12"
                  placeholder={isLogin ? "Enter your password" : "Create a secure password"}
                  minLength={!isLogin ? 8 : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center transition-colors duration-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-primary-navy" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-primary-navy" />
                  )}
                </button>
              </div>
              {!isLogin && (
                <p className="mt-2 text-sm text-gray-500">
                  Must be at least 8 characters with letters and numbers
                </p>
              )}
            </div>

            {/* Premium Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full evebank-button-primary disabled:opacity-50 disabled:cursor-not-allowed text-lg font-bold"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>{isLogin ? 'Signing You In...' : 'Creating Your Account...'}</span>
                  </div>
                ) : (
                  <span>{isLogin ? 'Sign In Securely' : 'Create My Account'}</span>
                )}
              </button>
            </div>
          </form>

          {/* Toggle Login/Register */}
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
                setFirstName('');
                setLastName('');
                setPassword('');
              }}
              className="text-primary-navy hover:text-primary-blue font-semibold transition-colors duration-200 text-lg"
            >
              {isLogin ? 
                "New to EveBank? Create your account" : 
                'Already have an account? Sign in'
              }
            </button>
          </div>
        </div>

        {/* Premium Security Features */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Lock className="h-4 w-4" />
              <span>256-bit SSL</span>
            </div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Multi-Factor Auth</span>
            </div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>FDIC Insured</span>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Your data is protected by bank-grade security protocols
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;