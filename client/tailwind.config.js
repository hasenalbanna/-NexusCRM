/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        brand: {
          blue: '#0071E3',
          black: '#1D1D1F',
          gray: '#86868B',
          'light-gray': '#F5F5F7',
        },
        status: {
          new: { bg: '#E1F5FE', text: '#0277BD', dot: '#29B6F6' },
          contacted: { bg: '#FFF8E1', text: '#F57F17', dot: '#FFC107' },
          qualified: { bg: '#EDE7F6', text: '#4527A0', dot: '#7E57C2' },
          proposal: { bg: '#FFF3E0', text: '#E65100', dot: '#FF7043' },
          won: { bg: '#E8F5E9', text: '#2E7D32', dot: '#66BB6A' },
          lost: { bg: '#FFEBEE', text: '#C62828', dot: '#EF5350' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { transform: 'translateY(16px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        scaleIn: { from: { transform: 'scale(0.97)', opacity: 0 }, to: { transform: 'scale(1)', opacity: 1 } },
        slideRight: { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)',
        'modal': '0 20px 60px rgba(0,0,0,0.15)',
      },
    },
  },
  plugins: [],
}
