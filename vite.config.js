import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: 'app.html',
      output: {
        entryFileNames: 'assets/site-[hash].js',
        assetFileNames: 'assets/site-[hash][extname]',
      },
    },
  },
})
