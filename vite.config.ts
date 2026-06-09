import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig(({ mode }) => {
  const isHtmlBuild = mode === 'html';

  return {
    base: '/', 
    define: {
      'process.env.NODE_ENV': JSON.stringify(isHtmlBuild ? 'production' : mode),
      'process': JSON.stringify({ env: { NODE_ENV: isHtmlBuild ? 'production' : mode } })
    },
    plugins: [
      react(),
      !isHtmlBuild && federation({
        name: 'remote_app',
        filename: 'remoteEntry.js', // Otomatis masuk ke dist/assets/remoteEntry.js
        exposes: {
          './Button': './src/components/Button.tsx',
          './ChatTrigger': './src/components/ChatTrigger.tsx',
          './ChatWindow': './src/components/ChatWindow.tsx',
        },
        shared: ['react', 'react-dom'],
      }),
    ],
    build: isHtmlBuild 
      ? {
          // Build khusus untuk HTML biasa (UMD)
          outDir: 'dist-html', 
          lib: {
            entry: resolve(__dirname, 'src/web-component.tsx'),
            name: 'RemoteButtonComponent',
            fileName: () => 'remote-button.umd.js',
            formats: ['umd'],
          },
          rollupOptions: { external: [] },
        }
      : {
          // Build standar untuk React Host (Biarkan default tanpa mengubah entryFileNames)
          outDir: 'dist', 
          modulePreload: false,
          target: 'esnext',
          minify: false,
          cssCodeSplit: false,
        },
    preview: {
      port: 5001,
      strictPort: true,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    },
  };
});