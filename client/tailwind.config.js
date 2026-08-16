/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        script: ['Great Vibes', 'cursive'],
        serif: ['Cormorant Infant', 'Georgia', 'serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif']
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        aurora: {
          rose: 'hsl(var(--aurora-rose))',
          mauve: 'hsl(var(--aurora-mauve))',
          blue: 'hsl(var(--aurora-blue))',
          champagne: 'hsl(var(--aurora-champagne))',
          ivory: 'hsl(var(--aurora-ivory))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(26px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'float-up': {
          '0%': { transform: 'translateY(0) translateX(0)', opacity: '0' },
          '10%': { opacity: '0.7' },
          '90%': { opacity: '0.5' },
          '100%': { transform: 'translateY(-108vh) translateX(var(--sway, 0))', opacity: '0' }
        },
        'drift-1': {
          to: { transform: 'translate(12%, 10%) scale(1.1)' }
        },
        'drift-2': {
          to: { transform: 'translate(-14%, -8%) scale(1.15)' }
        },
        'drift-3': {
          to: { transform: 'translate(-10%, 14%) scale(0.95)' }
        },
        'halo-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.06)', opacity: '1' }
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '15%': { transform: 'translateX(-10px)' },
          '30%': { transform: 'translateX(9px)' },
          '45%': { transform: 'translateX(-7px)' },
          '60%': { transform: 'translateX(5px)' },
          '75%': { transform: 'translateX(-3px)' },
          '90%': { transform: 'translateX(1px)' }
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-14px) scale(0.92)' },
          '60%': { opacity: '1', transform: 'translateY(3px) scale(1.03)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' }
        },
        'toast-out': {
          '0%': { opacity: '1', transform: 'translateY(0) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(-10px) scale(0.96)' }
        },
        'gate-fade': {
          '0%': { opacity: '1', filter: 'blur(0px)' },
          '100%': { opacity: '0', filter: 'blur(10px)', transform: 'scale(1.04)' }
        },
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'halo-pulse': 'halo-pulse 7s ease-in-out infinite',
        shake: 'shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both',
        'toast-in': 'toast-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-out': 'toast-out 0.35s ease-in both',
        'gate-fade': 'gate-fade 0.8s ease-in both',
        'page-in': 'page-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both'
      }
    }
  },
  plugins: []
};
