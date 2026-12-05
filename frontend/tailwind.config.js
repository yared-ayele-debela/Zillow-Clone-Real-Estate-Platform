/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        border: 'var(--border)',
        text: 'var(--text)',
        'text-muted': 'var(--text-muted)',
        primary: 'var(--primary)',
        'primary-hover': 'var(--primary-hover)',
        'primary-soft': 'var(--primary-soft)',
        'on-primary': 'var(--on-primary)',
        success: 'var(--success)',
        'success-soft': 'var(--success-soft)',
        'success-fill': 'var(--success-fill)',
        warning: 'var(--warning)',
        'warning-soft': 'var(--warning-soft)',
        'warning-fill': 'var(--warning-fill)',
        danger: 'var(--danger)',
        'danger-soft': 'var(--danger-soft)',
        'danger-fill': 'var(--danger-fill)',
        overlay: 'var(--overlay)',
        inverse: 'var(--text-inverse)',
        google: {
          blue: 'var(--google-blue)',
          green: 'var(--google-green)',
          yellow: 'var(--google-yellow)',
          red: 'var(--google-red)',
        },
      },
      textColor: {
        primary: 'var(--primary-text)',
      },
      fontFamily: {
        sans: ['var(--font-family)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius)',
        md: 'var(--radius)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
        '3xl': 'var(--radius-3xl)',
      },
    },
  },
  plugins: [],
};
