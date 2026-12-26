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
        ivory: {
          50: '#FFFFFF',
          100: '#FAF9F6',
          200: '#F4F1EA',
          300: '#E7E4DC',
          400: '#D6D1C4',
        },
        carbon: {
          950: '#141311',
          900: '#1C1A17',
          800: '#292524',
          700: '#44403C',
          600: '#57534E',
        },
        canvas: {
          DEFAULT: '#FAF9F6',
          subtle: '#F4F1EA',
          border: '#E7E4DC',
        },
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        signal: {
          emerald: '#059669',
          forest: '#065F46',
          mint: '#10B981',
          amber: '#D97706',
          gold: '#F59E0B',
          rose: '#E11D48',
          terracotta: '#EA580C',
        },
      },
      boxShadow: {
        '2xs': '0 1px 1px 0 rgb(20 19 17 / 0.03)',
        xs: '0 1px 2px 0 rgb(20 19 17 / 0.05)',
        card: '0 1px 2px rgb(20 19 17 / 0.03), 0 8px 24px -12px rgb(20 19 17 / 0.07)',
        soft: '0 2px 8px rgb(20 19 17 / 0.04), 0 14px 36px -14px rgb(20 19 17 / 0.10)',
        lift: '0 6px 16px rgb(20 19 17 / 0.05), 0 26px 52px -18px rgb(20 19 17 / 0.14)',
        emerald: '0 10px 28px -10px rgb(5 150 105 / 0.35)',
        glow: '0 0 0 1px rgb(5 150 105 / 0.2), 0 14px 36px -12px rgb(16 185 129 / 0.25)',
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
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(14px, -10px) scale(1.03)' },
          '66%': { transform: 'translate(-10px, 8px) scale(0.98)' },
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
          '0%': { transform: 'translateY(-12%)', opacity: '0' },
          '15%': { opacity: '1' },
          '85%': { opacity: '1' },
          '100%': { transform: 'translateY(420%)', opacity: '0' },
        },
        auraPulse: {
          '0%, 100%': { opacity: '0.45', transform: 'scale(0.96)' },
          '50%': { opacity: '0.85', transform: 'scale(1.05)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        queueSlide: {
          '0%': { opacity: '0', transform: 'translateX(-14px)' },
          '15%, 85%': { opacity: '1', transform: 'translateX(0px)' },
          '100%': { opacity: '0', transform: 'translateX(14px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.35s ease-out both',
        fadeUp: 'fadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both',
        float: 'float 6s ease-in-out infinite',
        floatSlow: 'floatSlow 12s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        orbitCW: 'orbitCW 22s linear infinite',
        orbitCCW: 'orbitCCW 16s linear infinite',
        scanSweep: 'scanSweep 3.8s ease-in-out infinite',
        auraPulse: 'auraPulse 3.8s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        radarSweep: 'radarSweep 4.5s linear infinite',
        queueSlide: 'queueSlide 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
