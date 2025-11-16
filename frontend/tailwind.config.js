/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nude/Neutral Palette (as nested color, used via bg-nude-50 etc.)
        nude: {
          50:  '#f8f3ef',
          100: '#f1e7df',
          200: '#e3d0bf',
          300: '#d5b9a0',
          400: '#c7a280',
          500: '#b98b61',
          600: '#9a7350',
          700: '#7b5b3e',
          800: '#5c432d',
          900: '#3e2b1b',
        },
        charcoal: {
          50: '#F7F7F6',
          100: '#E3E3E1',
          200: '#C7C7C4',
          300: '#ABABA7',
          400: '#8F8F8A',
          500: '#73736D',
          600: '#5C5C57',
          700: '#454541',
          800: '#2E2E2B',  // Main dark text
          900: '#171716',
        },
        taupe: {
          50: '#F5F3F0',
          100: '#E8E4DD',
          200: '#D1C9BB',
          300: '#BAAE99',
          400: '#A39377',
          500: '#8C7855',  // Main taupe
          600: '#706044',
          700: '#544833',
          800: '#383022',
          900: '#1C1811',
        },
        accent: {
          rose: '#C9ADA7',        // Soft rose
          sage: '#9CA986',        // Muted sage
          terracotta: '#B4846C',  // Warm terra
        },
        status: {
          success: '#88AB8E',   // Muted green
          warning: '#D4A574',   // Muted amber
          error: '#B4846C',     // Muted coral
          info: '#A6B1C2',      // Muted blue-gray
        },

        // Legacy flat aliases (for existing class usage like bg-accent-sage, text-success-soft, etc.)
        'accent-rose': '#C9ADA7',
        'accent-sage': '#9CA986',
        'accent-terracotta': '#B4846C',
        'success-soft': '#88AB8E',
        'warning-soft': '#D4A574',
        'error-soft': '#B4846C',
        'info-soft': '#A6B1C2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'Cormorant', 'serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(45, 35, 30, 0.08)',
      },
      transitionTimingFunction: {
        'soft-ease': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
