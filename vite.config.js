import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';

  return {
    logLevel: 'error',
    plugins: [
      // Hanya muat plugin base44 jika di laptop (development)
      ...(isDev ? [
        base44({
          legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
          hmrNotifier: true,
          navigationNotifier: true,
          analyticsTracker: true,
          visualEditAgent: false,
        })
      ] : []),
      react(),
    ]
  }
});