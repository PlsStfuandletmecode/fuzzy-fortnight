import { defineConfig } from 'vite';
export default defineConfig({
    root: '.',
    base: './',
    build: { outDir: 'dist', emptyOutDir: true, minify: 'esbuild' },
    server: { host: true, port: 3000 }
});
