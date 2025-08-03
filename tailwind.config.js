/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
        xl: '1rem',
        '2xl': '1.5rem',
        'premium': '1.25rem',
  		},
  		colors: {
        border: 'rgb(var(--neutral-200))',
        input: 'rgb(var(--neutral-200))',
        ring: 'rgb(var(--primary-500))',
        background: 'rgb(var(--neutral-50))',
        foreground: 'rgb(var(--neutral-900))',
        
        primary: {
          50: 'rgb(var(--primary-50))',
          100: 'rgb(var(--primary-100))',
          500: 'rgb(var(--primary-500))',
          600: 'rgb(var(--primary-600))',
          700: 'rgb(var(--primary-700))',
          DEFAULT: 'rgb(var(--primary-600))',
          foreground: 'rgb(255 255 255)',
        },
        
        success: {
          50: 'rgb(var(--success-50))',
          100: 'rgb(var(--success-100))',
          500: 'rgb(var(--success-500))',
          600: 'rgb(var(--success-600))',
          DEFAULT: 'rgb(var(--success-500))',
          foreground: 'rgb(255 255 255)',
        },
        
        warning: {
          50: 'rgb(var(--warning-50))',
          100: 'rgb(var(--warning-100))',
          500: 'rgb(var(--warning-500))',
          600: 'rgb(var(--warning-600))',
          DEFAULT: 'rgb(var(--warning-500))',
          foreground: 'rgb(255 255 255)',
        },
        
        error: {
          50: 'rgb(var(--error-50))',
          100: 'rgb(var(--error-100))',
          500: 'rgb(var(--error-500))',
          600: 'rgb(var(--error-600))',
          DEFAULT: 'rgb(var(--error-500))',
          foreground: 'rgb(255 255 255)',
        },
        
        neutral: {
          50: 'rgb(var(--neutral-50))',
          100: 'rgb(var(--neutral-100))',
          200: 'rgb(var(--neutral-200))',
          300: 'rgb(var(--neutral-300))',
          400: 'rgb(var(--neutral-400))',
          500: 'rgb(var(--neutral-500))',
          600: 'rgb(var(--neutral-600))',
          700: 'rgb(var(--neutral-700))',
          800: 'rgb(var(--neutral-800))',
          900: 'rgb(var(--neutral-900))',
        },
        
        gray: {
          50: 'rgb(var(--neutral-50))',
          100: 'rgb(var(--neutral-100))',
          200: 'rgb(var(--neutral-200))',
          300: 'rgb(var(--neutral-300))',
          400: 'rgb(var(--neutral-400))',
          500: 'rgb(var(--neutral-500))',
          600: 'rgb(var(--neutral-600))',
          700: 'rgb(var(--neutral-700))',
          800: 'rgb(var(--neutral-800))',
          900: 'rgb(var(--neutral-900))',
        },
        
        blue: {
          50: 'rgb(var(--primary-50))',
          100: 'rgb(var(--primary-100))',
          500: 'rgb(var(--primary-500))',
          600: 'rgb(var(--primary-600))',
          700: 'rgb(var(--primary-700))',
        },
        
        green: {
          50: 'rgb(var(--success-50))',
          100: 'rgb(var(--success-100))',
          500: 'rgb(var(--success-500))',
          600: 'rgb(var(--success-600))',
        },
        
        yellow: {
          50: 'rgb(var(--warning-50))',
          100: 'rgb(var(--warning-100))',
          500: 'rgb(var(--warning-500))',
          600: 'rgb(var(--warning-600))',
        },
        
        red: {
          50: 'rgb(var(--error-50))',
          100: 'rgb(var(--error-100))',
          500: 'rgb(var(--error-500))',
          600: 'rgb(var(--error-600))',
        },
        
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'medium': '0 4px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'strong': '0 10px 40px -10px rgba(0, 0, 0, 0.15), 0 4px 25px -5px rgba(0, 0, 0, 0.1)',
        'premium': '0 20px 60px -10px rgba(0, 0, 0, 0.15), 0 8px 30px -5px rgba(0, 0, 0, 0.1)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'gradient-success': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'gradient-warning': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'gradient-dark': 'linear-gradient(135deg, #2d3748 0%, #1a202c 100%)',
        'gradient-light': 'linear-gradient(135deg, #ffffff 0%, #f7fafc 100%)',
      },
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
  		}
  	}
  },
  plugins: [import("tailwindcss-animate"), require('@tailwindcss/forms')],
}

