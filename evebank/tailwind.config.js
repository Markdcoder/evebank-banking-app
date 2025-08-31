/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				// EveBank Brand Colors - Blue & Gold Premium Theme
				primary: {
					50: '#eff6ff',   // Lightest blue
					100: '#dbeafe',  // Light blue
					200: '#bfdbfe',  // Medium light blue
					300: '#93c5fd',  // Medium blue
					400: '#60a5fa',  // Blue
					500: '#2563eb',  // Primary blue (main brand)
					600: '#1d4ed8',  // Darker blue
					700: '#1e40af',  // Dark blue
					800: '#1e3a8a',  // Very dark blue
					900: '#172554',  // Darkest blue
					950: '#0f172a',  // Almost black blue
					DEFAULT: '#2563eb',
					foreground: '#ffffff',
				},
				gold: {
					50: '#fffdf7',   // Lightest gold
					100: '#fffbeb',  // Light gold
					200: '#fef3c7',  // Medium light gold
					300: '#fde68a',  // Medium gold
					400: '#fcd34d',  // Gold
					500: '#f59e0b',  // Primary gold (accent)
					600: '#d97706',  // Darker gold
					700: '#b45309',  // Dark gold
					800: '#92400e',  // Very dark gold
					900: '#78350f',  // Darkest gold
					DEFAULT: '#f59e0b',
				},
				// Enhanced semantic colors
				success: {
					50: '#ecfdf5',
					500: '#10b981',
					600: '#059669',
					DEFAULT: '#10b981',
				},
				warning: {
					50: '#fffbeb',
					500: '#f59e0b',
					600: '#d97706',
					DEFAULT: '#f59e0b',
				},
				error: {
					50: '#fef2f2',
					500: '#ef4444',
					600: '#dc2626',
					DEFAULT: '#ef4444',
				},
				// Standard colors
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				secondary: {
					DEFAULT: '#f1f5f9',
					foreground: '#0f172a',
				},
				accent: {
					DEFAULT: '#f59e0b', // Gold accent
					foreground: '#ffffff',
				},
				destructive: {
					DEFAULT: '#ef4444',
					foreground: '#ffffff',
				},
				muted: {
					DEFAULT: '#f8fafc',
					foreground: '#64748b',
				},
				popover: {
					DEFAULT: '#ffffff',
					foreground: '#0f172a',
				},
				card: {
					DEFAULT: '#ffffff',
					foreground: '#0f172a',
				},
			},
			fontFamily: {
				// Premium banking fonts
				sans: ['Inter', 'system-ui', 'sans-serif'],
				serif: ['Georgia', 'serif'],
				mono: ['JetBrains Mono', 'monospace'],
			},
			boxShadow: {
				'elevation-low': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
				'elevation-medium': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
				'elevation-high': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
				'gold-glow': '0 0 20px rgba(245, 158, 11, 0.3)',
				'blue-glow': '0 0 20px rgba(37, 99, 235, 0.3)',
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
				fadeIn: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				slideUp: {
					'0%': { transform: 'translateY(10px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fadeIn 0.5s ease-in-out',
				'slide-up': 'slideUp 0.3s ease-out',
				'pulse-gold': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}