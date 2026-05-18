/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit_700Bold'],
        displaySemi: ['Outfit_600SemiBold'],
        body: ['DMSans_400Regular'],
        bodyMedium: ['DMSans_500Medium'],
      },
      colors: {
        primary: {
          50: '#fdf5f3',
          100: '#fce8e4',
          200: '#f9d0c9',
          300: '#f3ab9e',
          400: '#e97f6d',
          500: '#c2543d',
          600: '#a84330',
          700: '#8c3729',
          800: '#743027',
          900: '#612d26',
        },
        app: {
          bg: '#FAF7F2',
          bgMuted: '#F3EEE8',
          card: '#FFFFFF',
          cardMuted: '#FFFDF9',
          field: '#F3EEE8',
          border: '#E8E0D6',
          text: '#2C2825',
          textMuted: '#6B6560',
          textSubtle: '#948C84',
          elevated: '#FFFFFF',
        },
      },
      borderRadius: {
        xl: 16,
      },
    },
  },
  plugins: [],
};
