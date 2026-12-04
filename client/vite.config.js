import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'logo.png', 'logo-light.png', 'logo-dark.png', 'ads.txt', 'robots.txt', 'sitemap.xml'],
      manifest: {
        name: 'HeartBliss — Cuida tu Corazón',
        short_name: 'HeartBliss',
        description: 'Plataforma digital de salud y cuidado cardiovascular para jóvenes de 18 a 29 años',
        theme_color: '#7A433A',
        background_color: '#F8F4EB',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,txt,xml}'],
        navigateFallbackDenylist: [/^\/ads\.txt$/, /^\/robots\.txt$/, /^\/sitemap\.xml$/, /^\/api\/.*/],
        runtimeCaching: [
          {
            urlPattern: /\/api\/.*$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 7 días
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  define: {
    // Comprobar en tiempo de compilación si existen los archivos de Firebase
    'import.meta.env.VITE_HAS_ANDROID_GOOGLE_SERVICES': JSON.stringify(
      fs.existsSync(path.resolve(__dirname, 'android/app/google-services.json'))
    ),
    'import.meta.env.VITE_HAS_IOS_GOOGLE_SERVICES': JSON.stringify(
      fs.existsSync(path.resolve(__dirname, 'ios/App/App/GoogleService-Info.plist'))
    ),
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/images': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
