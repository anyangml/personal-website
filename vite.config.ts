import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { atlasPage } from './utils/atlasPage'

export default defineConfig({
  base: '/personal-website/',
  server: { port: 3000 },
  plugins: [react(), atlasPage()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/katex/')) return 'math'
        },
      },
    },
  },
})
