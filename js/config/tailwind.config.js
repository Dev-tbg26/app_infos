/**
 * Configuración de diseño y tokens de tema para Tailwind CSS CDN.
 * Se carga en el <head> después del script de Tailwind.
 */
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        studio: {
          bg: '#080C12',
          panel: '#0D131D',
          card: '#131B29',
          border: '#1E293B',
          cyan: '#06B6D4',
          cyanBright: '#22D3EE',
          purple: '#7C3AED',
        },
      },
    },
  },
};
