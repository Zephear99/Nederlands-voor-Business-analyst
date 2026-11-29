import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// npm run build        → dist/ : site web + PWA (GitHub Pages)
// npm run build:single → dist-single/index.html : fichier unique, s'ouvre d'un double-clic
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  base: './',
  build: mode === 'single' ? { outDir: 'dist-single', copyPublicDir: false } : { outDir: 'dist', chunkSizeWarningLimit: 1500 },
}))
