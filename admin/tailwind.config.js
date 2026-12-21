/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        gold: '#C5A46D', activeNav: '#F3E5D0', beige: '#FAF9F6',
        cardBorder: '#EAE5DC', headerBorder: '#E5E7EB',
        ink: '#292929', muted: '#6B7280',
        success: '#2E9D70', info: '#3B82F6', warning: '#F59E0B', danger: '#EF4444', purple: '#7655B5',
      },
      borderRadius: { card: '14px' },
    },
  },
  plugins: [],
};
