// import tailwindcss from '@tailwindcss/vite';
// import react from '@vitejs/plugin-react';
// import path from 'path';
// import {defineConfig, loadEnv} from 'vite';

// export default defineConfig(({mode}) => {
//   const env = loadEnv(mode, '.', '');
//   return {
//     plugins: [react(), tailwindcss()],
//     define: {
//       'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
//     },
//     resolve: {
//       alias: {
//         '@': path.resolve(__dirname, '.'),
//       },
//     },
//     server: {
//       host: '0.0.0.0',          // Allow external access
//       allowedHosts: ["agenda-assignment-gonna-continues.trycloudflare.com"],      // Allow ngrok / external domains
//       hmr: process.env.DISABLE_HMR !== 'true',
//     },
//   };
// });

// import tailwindcss from '@tailwindcss/vite';
// import react from '@vitejs/plugin-react';
// import path from 'path';
// import { defineConfig, loadEnv } from 'vite';

// export default defineConfig(({ mode }) => {
//   const env = loadEnv(mode, '.', '');
//   return {
//     plugins: [react(), tailwindcss()],
//     define: {
//       'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
//     },
//     resolve: {
//       alias: {
//         '@': path.resolve(__dirname, '.'),
//       },
//     },
//     server: {
//       host: '0.0.0.0',
//       allowedHosts: ["agenda-assignment-gonna-continues.trycloudflare.com"],
//       hmr: process.env.DISABLE_HMR !== 'true',
//       watch: {
//         usePolling: true,       // ← forces Vite to detect file changes
//         interval: 300,          // check every 300ms
//       },
//       proxy: {
//         '/api': {
//           target: 'http://localhost:3000',   // ← forwards /api calls to your Express server
//           changeOrigin: true,
//         },
//         '/uploads': {
//           target: 'http://localhost:3000',
//           changeOrigin: true,
//         },
//       },
//     },
//   };
// });


import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

// ─── Plugin: full reload when site.config.ts changes ─────────────────────────
// function configReloadPlugin() {
//   return {
//     name: 'config-reload',
//     handleHotUpdate({ file, server }: { file: string; server: any }) {
//       if (file.includes('site.config.ts')) {
//         console.log('[vite] site.config.ts changed — reloading...');
//         server.ws.send({ type: 'full-reload' });
//         return [];
//       }
//     },
//   };
// }

function configReloadPlugin() {
  return {
    name: 'config-reload',
    handleHotUpdate({ file, server }: { file: string; server: any }) {
      if (file.includes('site.config.ts')) {
        console.log('[vite] site.config.ts changed — full reload');
        // Invalidate all modules in the server module graph
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: 'full-reload', path: '*' });
        return [];
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), configReloadPlugin()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      allowedHosts: ["agenda-assignment-gonna-continues.trycloudflare.com"],
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: {
        usePolling: true,
        interval: 300,
      },
      proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err, req, res) => {
            // Silently ignore ECONNREFUSED while Express is starting up
            if ((err as any).code === 'ECONNREFUSED') return;
            console.error('Proxy error:', err);
          });
        },
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
    },
  };
});