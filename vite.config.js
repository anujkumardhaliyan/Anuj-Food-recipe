import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwind()],
  // Local development: forward /api to TheMealDB (production uses the Netlify function)
  server: {
    proxy: {
      '/api': {
        target: 'https://www.themealdb.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, '/api/json/v1/1'),
      },
    },
  },
})
