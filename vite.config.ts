import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // './' agar bisa dibuka dari subfolder GitHub Pages (username.github.io/nama-repo/)
  base: './',
  plugins: [react(), tailwindcss()],
});
