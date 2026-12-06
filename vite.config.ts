import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { adminPlugin } from './admin/server';

export default defineConfig({
  // adminPlugin n'est actif qu'en développement (`npm run dev`) : il n'existe pas dans le site publié.
  plugins: [react(), adminPlugin()],
  build: { target: 'es2022', sourcemap: false },
  // Permet l'aperçu derrière un proxy (Codespaces, e2b, etc.).
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true },
});
