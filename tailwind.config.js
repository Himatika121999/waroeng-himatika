/** Warna & radius mengikuti src/styles/design-tokens.css (halaman publik memakai variabel CSS langsung;
 *  nilai di sini menjaga dashboard admin tetap konsisten). */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          burgundy: '#8C0F15', // --color-primary
          red: '#730B10',      // --color-primary-hover
          deep: '#4A070A',     // --color-primary-deep
          orange: '#D9782B',
          cream: '#F9F5EE',    // --color-bg-base
          ink: '#1F1918',      // --color-text-primary
          muted: '#8E847E',    // --color-text-muted
          line: '#EAE2D6',     // --color-border-subtle
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Cormorant Garamond', 'serif'],
      },
      // Radius kecil & terbatas sesuai brief (hindari card membulat berulang).
      borderRadius: { lg: '2px', xl: '3px', '2xl': '4px', '3xl': '4px' },
      boxShadow: { soft: '0 4px 20px -2px rgba(31, 25, 24, 0.05)' },
    },
  },
  plugins: [],
}
