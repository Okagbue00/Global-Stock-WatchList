import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Served from https://okagbue00.github.io/Global-Stock-WatchList/
  base: '/Global-Stock-WatchList/',
});
