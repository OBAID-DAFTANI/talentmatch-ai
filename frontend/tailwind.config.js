/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#191325',
        surface: '#FFFFFF',
        canvas: '#F8F6FC',
        border: '#E7E1F5',
        brand: {
          50: '#F2EDFC',
          100: '#E0D3F9',
          400: '#9B77E8',
          500: '#7C3AED',
          600: '#6D28D9',
          700: '#55199F'
        },
        accent: {
          50: '#F3FCE3',
          100: '#E4F8BF',
          400: '#BEF264',
          500: '#A3E635',
          600: '#84CC16',
          700: '#65A30D'
        },
        amber: {
          50: '#FDF3E3',
          400: '#F2BE6B',
          600: '#E8A33D',
          700: '#C4801F'
        },
        teal: {
          50: '#E6F7F1',
          400: '#4CBE97',
          600: '#1F9D77'
        },
        coral: {
          50: '#FDECEA',
          600: '#D9563F'
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      }
    }
  },
  plugins: []
};