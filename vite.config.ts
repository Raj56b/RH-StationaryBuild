import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `./` keeps asset paths relative so the build works both locally and at
// https://<username>.github.io/<repo-name>/. The deploy workflow may override it.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), tailwindcss()],
});
