import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";
import animate from "tailwindcss-animate"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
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
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
		  textShadow: {
			DEFAULT: '0 2px 15px #000',
			'white': '0 0 15px #fff, 0 0 30px #fff, 0 0 45px #fff, 0 0 60px #fff',
			'outline': '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
			'outline-2': '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000',
		},
  		fontFamily: {
  			sans: [
  				'var(--font-sans)',
                    ...fontFamily.sans
                ]
  		},
  		keyframes: {
  			'flip-out': {
  				'0%': {
  					transform: 'perspective(1000px) rotateX(0deg)',
  					transformOrigin: 'bottom',
  					opacity: '1'
  				},
  				'100%': {
  					transform: 'perspective(1000px) rotateX(-90deg)',
  					transformOrigin: 'bottom',
  					opacity: '0'
  				}
  			},
  			'flip-in': {
  				'0%': {
  					transform: 'perspective(1000px) rotateX(90deg)',
  					transformOrigin: 'bottom',
  					opacity: '0'
  				},
  				'100%': {
  					transform: 'perspective(1000px) rotateX(0deg)',
  					transformOrigin: 'bottom',
  					opacity: '1'
  				}
  			},
  			'slide-down-out': {
  				'0%': {
  					transform: 'translateY(0)',
  					opacity: '1'
  				},
  				'100%': {
  					transform: 'translateY(15px)',
  					opacity: '0'
  				}
  			},
  			'slide-down-in': {
  				'0%': {
  					transform: 'translateY(-15px)',
  					opacity: '0'
  				},
  				'100%': {
  					transform: 'translateY(0)',
  					opacity: '1'
  				}
  			},
  			'slide-out': {
  				'0%': {
  					transform: 'translateY(0)'
  				},
  				'100%': {
  					transform: 'translateY(100%)'
  				}
  			},
  			'slide-in': {
  				'0%': {
  					transform: 'translateY(-100%)'
  				},
  				'100%': {
  					transform: 'translateY(0)'
  				}
  			},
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
  			'scroll': {
  				'0%': { transform: 'translateX(0)' },
  				'100%': { transform: 'translateX(-50%)' }
  			}
  		},
  		animation: {
  			'flip-out': 'flip-out 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  			'flip-in': 'flip-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  			'slide-down-out': 'slide-down-out 0.2s ease-in-out',
  			'slide-down-in': 'slide-down-in 0.2s ease-in-out',
  			'slide-out': 'slide-out 0.2s ease-in forwards',
  			'slide-in': 'slide-in 0.2s ease-in forwards',
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'scroll': 'scroll 15s linear infinite'
  		}
  	}
  },
  plugins: [
    animate,
    function({ addUtilities }: { addUtilities: (utilities: Record<string, { [key: string]: string }>) => void }) {
      addUtilities({
        '.pause-animation': {
          'animation-play-state': 'paused'
        }
      })
    }
  ]
} satisfies Config;

export default config;