import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  // The app stylesheet stays render-blocking: prerendered HTML must not paint
  // unstyled before CSS arrives (deferring it produced a ~0.45 CLS on cold loads).
  plugins: [react()],
  base: '/',
  build: {
    // Never inline WebP covers: keeping them as files preserves caching and avoids
    // bloating the entry bundle when a variant falls under the default 4 kB limit.
    assetsInlineLimit: (filePath) => (filePath.endsWith('.webp') ? false : undefined),
    rollupOptions: {
      output: isSsrBuild ? {} : {
        manualChunks: {
          'vendor-react': ['react', 'react-dom/client', 'react/jsx-runtime'],
          'vendor-router': ['react-router-dom'],
          'vendor-i18n': ['i18next', 'react-i18next'],
          'vendor-motion': ['motion'],
        }
      }
    }
  }
}))
