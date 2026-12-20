import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['assets/icon/favicon.png', 'assets/icon/icon.png'],
      manifest: {
        name: 'Spevník',
        short_name: 'Spevník',
        description: 'Piesne s akordmi, nahrávky, noty a playlisty',
        lang: 'sk',
        start_url: '/',
        display: 'standalone',
        theme_color: '#3880ff',
        background_color: '#ffffff',
        icons: [{ src: 'assets/icon/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }],
      },
      workbox: {
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            // All songs, playlists… – fresh when online, last copy when offline.
            urlPattern: ({ url }) => url.pathname.endsWith('/api/get') && !url.searchParams.has('type'),
            handler: 'NetworkFirst',
            options: { cacheName: 'spevnik-data', networkTimeoutSeconds: 6, expiration: { maxEntries: 4 } },
          },
          {
            // Liturgical days (lc.kbs.sk via the API): they don't change, so a kept copy is fine.
            urlPattern: ({ url }) => url.pathname.endsWith('/api/get') && url.searchParams.get('type') === 'liturgy',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'spevnik-liturgy', expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 60 } },
          },
        ],
      },
    }),
  ],
  // Output goes to build/ (uploaded to the FTP as before). Ionic itself is most of the ~400 kB gzipped bundle.
  build: { outDir: 'build', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
