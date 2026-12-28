import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/La_mas_linda/',
  publicDir: 'public',
  build: {
    target: 'es2022',
    sourcemap: false
  },
  plugins: [
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'icons/dayanna-monogram.svg',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-512-maskable.png'
      ],
      manifest: {
        name: 'La casa de los recuerdos de Dayanna',
        short_name: 'La Casa',
        description: 'Un recorrido interactivo por los recuerdos de Dayanna Aracely Ortiz Taday.',
        lang: 'es',
        id: '/La_mas_linda/',
        start_url: '/La_mas_linda/',
        scope: '/La_mas_linda/',
        display: 'standalone',
        orientation: 'landscape',
        theme_color: '#17130f',
        background_color: '#17130f',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['index.html', 'assets/**/*.{js,css}', 'icons/*.{png,svg}'],
        navigateFallback: '/La_mas_linda/index.html',
        navigateFallbackDenylist: [
          /^\/La_mas_linda\/archivo\//,
          /^\/La_mas_linda\/experiencias\//,
          /^\/La_mas_linda\/la-mas-linda-original\.html/
        ],
        runtimeCaching: [
          {
            urlPattern: /\/La_mas_linda\/models\/.*\.glb$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dayanna-models-v1',
              expiration: { maxEntries: 25, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          },
          {
            urlPattern: /\/La_mas_linda\/(img|css|js)\//i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'dayanna-original-assets-v1',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          },
          {
            urlPattern: /\/La_mas_linda\/Sonidos\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dayanna-audio-v1',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          },
          {
            urlPattern: /\/La_mas_linda\/(archivo|experiencias)\/.*\.html$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'dayanna-memories-html-v1',
              expiration: { maxEntries: 25, maxAgeSeconds: 60 * 60 * 24 * 14 }
            }
          }
        ]
      }
    })
  ]
});
