import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendURL = env.VITE_NEBRASKA_BACKEND_URL || 'http://localhost:8000';

  return {
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: 'src/setupTests.ts',
      include: ['src/**/*.{spec,test}.{js,jsx,ts,tsx}'],
      coverage: {
        provider: 'istanbul',
        reporter: ['text', 'text-summary'],
        include: ['src/**/*.{js,jsx,ts,tsx}'],
        exclude: [
          'src/setupTests.ts',
          'e2e/',
          'node_modules/',
          'build/',
          'src/**/*.stories*.{js,jsx,ts,tsx}',
          'src/components/**/index.tsx',
        ],
        thresholds: {
          lines: 23.6,
          functions: 21.09,
          statements: 23.57,
          branches: 17,
        },
      },
    },
    resolve: {
      alias: [
        {
          find: /^formik-mui$/,
          replacement: path.resolve(import.meta.dirname, 'src/compat/formik-mui/index.tsx'),
        },
      ],
    },
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: backendURL,
          changeOrigin: true,
        },
        '/config': {
          target: backendURL,
          changeOrigin: true,
        },
      },
    },
  };
});
