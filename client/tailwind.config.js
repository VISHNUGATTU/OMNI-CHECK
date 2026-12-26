/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        sapphire: {
          950: '#060C1D',
          900: '#0B152E',
          850: '#0D1936',
          800: '#0F1D3D',
          700: '#172952',
          600: '#21376B',
        },
        canvas: {
          DEFAULT: '#F4F7FC',
          subtle: '#EDF2FA',
          border: '#E2EAF4',
        },
        ink: {
          950: '#060C1D',
          900: '#0B152E',
          850: '#0E1A36',
          800: '#132142',
          700: '#1E2F57',
          600: '#334155',
        },
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#60A5FA',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#3730A3',
          800: '#312E81',
          900: '#1E1B4B',
        },
        signal: {
          cyan: '#06B6D4',
          cyanDeep: '#0891B2',
          cobalt: '#2563EB',
          indigo: '#312E81',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
        },
      },
      boxShadow: {
        '2xs': '0 1px 1px 0 rgb(6 12 29 / 0.04)',
        xs: '0 1px 2px 0 rgb(6 12 29 / 0.05)',
        card: '0 1px 2px rgb(6 12 29 / 0.04), 0 8px 24px -10px rgb(15 29 61 / 0.08)',
        soft: '0 2px 6px rgb(6 12 29 / 0.04), 0 12px 32px -12px rgb(15 29 61 / 0.12)',
        lift: '0 4px 12px rgb(6 12 29 / 0.06), 0 24px 48px -16px rgb(15 29 61 / 0.18)',
        cobalt: '0 10px 30px -10px rgb(37 99 235 / 0.5)',
        glow: '0 0 0 1px rgb(37 99 235 / 0.25), 0 12px 40px -10px rgb(6 182 212 / 0.45)',
      },
      spacing: {
        4.5: '1.125rem',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        orbitCW: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        orbitCCW: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        scanSweep: {
          '0%': { transform: 'translateY(-10%)', opacity: '0' },
          '15%': { opacity: '1' },
          '85%': { opacity: '1' },
          '100%': { transform: 'translateY(420%)', opacity: '0' },
        },
        auraPulse: {
          '0%, 100%': { opacity: '0.45', transform: 'scale(0.96)' },
          '50%': { opacity: '0.85', transform: 'scale(1.04)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.35s ease-out both',
        fadeUp: 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        orbitCW: 'orbitCW 22s linear infinite',
        orbitCCW: 'orbitCCW 16s linear infinite',
        scanSweep: 'scanSweep 3.8s ease-in-out infinite',
        auraPulse: 'auraPulse 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
