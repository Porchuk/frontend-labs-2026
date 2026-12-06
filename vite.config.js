import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    assetsDir: '',
    rollupOptions: {
      input: 'app.html',
      output: {
        entryFileNames: 'site-[hash].js',
        assetFileNames: 'site-[hash][extname]',
      },
    },
  },
})
