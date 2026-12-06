import { test, chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

test('audit Lighthouse mobile de la version de production (optionnel)', async () => {
  test.skip(process.env.RUN_LIGHTHOUSE !== '1', 'Activer avec RUN_LIGHTHOUSE=1. Télécharge Lighthouse via npx.');
  test.setTimeout(180000);
  fs.mkdirSync('qa', { recursive: true });
  execFileSync('npx', [
    '--yes', 'lighthouse@12.8.2', 'http://127.0.0.1:4173/',
    `--chrome-path=${process.env.CHROME_PATH || chromium.executablePath()}`,
    '--chrome-flags=--no-sandbox --headless --disable-dev-shm-usage',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--output=json', '--output-path=qa/lighthouse-mobile.json', '--quiet'
  ], { timeout: 150000, stdio: 'pipe', env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() } });
  const result = JSON.parse(fs.readFileSync('qa/lighthouse-mobile.json', 'utf8'));
  console.log('Lighthouse mobile (audit local, conditions simulées) :', Object.fromEntries(Object.entries(result.categories).map(([id, value]) => [id, (value as { score: number }).score * 100])));
});
