import { defineConfig } from 'vite';

// Vite configuration for Nimbus: The Rainmaker
export default defineConfig({
    root: '.',
    base: './',
    publicDir: 'public',
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        emptyOutDir: true,
        sourcemap: false,
        minify: 'esbuild'
    },
    server: {
        host: true,
        port: 3000,
        https: false,
        open: false
    }
});
