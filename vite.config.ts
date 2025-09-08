import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['react-is'],
  },
  build: {
    // Production optimizations
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      external: [],
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom', 'react-is'],
          'supabase': ['@supabase/supabase-js'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-tabs'],
          'chart': ['chart.js', 'react-chartjs-2', 'recharts'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    sourcemap: false, // Disable sourcemaps in production
  },
  server: {
    port: 5174,
    host: '0.0.0.0', // Allow external connections from any IP
    allowedHosts: [
      'localhost',
      '192.168.0.51',
      'connect.poojabharat.com',
      'healthcheck.railway.app',
      '.railway.app',
      '.up.railway.app'
    ],
  },
  preview: {
    port: 4173,
    host: true, // Allow external connections in preview mode
    allowedHosts: [
      'localhost',
      'connect.poojabharat.com',
      'healthcheck.railway.app',
      '.railway.app',
      '.up.railway.app'
    ],
  },
});