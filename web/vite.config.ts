import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Se publica en https://lankamar.github.io/anonimizador-clinico/
export default defineConfig({
  base: '/anonimizador-clinico/',
  plugins: [react()],
});
