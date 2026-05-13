/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', '"SF Mono"', '"JetBrains Mono"', 'Menlo', 'monospace'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        // Provider hues — refined for the new dark surfaces (HSL form)
        google: '#EA4335',
        microsoft: '#0078D4',
        yahoo: '#8B5CF6',          // slightly softer than #6001D2 on dark
        icloud: '#A2AAAD',
        // Semantic event colors
        ai: '#10B981',             // emerald — keeps "AI / success" meaning
        mirror: '#6B7280',
        // Status
        success: 'hsl(160 70% 45%)',
        warning: 'hsl(38 92% 60%)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 6px)',
        xl: 'calc(var(--radius) + 4px)',
        '2xl': 'calc(var(--radius) + 10px)',
      },
      boxShadow: {
        'card-sm': '0 1px 0 hsl(var(--foreground) / 0.04) inset, 0 1px 2px hsl(0 0% 0% / 0.40)',
        'card-md': '0 1px 0 hsl(var(--foreground) / 0.04) inset, 0 8px 24px hsl(0 0% 0% / 0.45)',
        'card-lg': '0 1px 0 hsl(var(--foreground) / 0.05) inset, 0 22px 60px hsl(0 0% 0% / 0.55)',
        glow:     '0 0 0 1px hsl(var(--primary) / 0.40), 0 10px 30px hsl(var(--primary) / 0.20)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
