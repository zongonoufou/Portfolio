import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 1000 },
    browserName: 'chromium',
    headless: true,
    screenshot: 'only-on-failure'
  },
  webServer: [
    { command: 'npm run preview -- --port 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: false, timeout: 30000 },
    // Serveur de développement : seul endroit où l'espace d'administration existe.
    { command: 'npx vite --port 5174 --strictPort', url: 'http://127.0.0.1:5174/admin.html', reuseExistingServer: false, timeout: 30000 }
  ]
});
