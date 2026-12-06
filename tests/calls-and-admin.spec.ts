import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const ADMIN = 'http://127.0.0.1:5174/admin.html';

test('appels à participation : état vide honnête et proposition de projet', async ({ page }) => {
  await page.goto('/');
  await page.locator('.desktop-nav').getByRole('link', { name: 'Collaborer' }).click();
  const section = page.locator('#appels');
  await expect(section.getByRole('heading', { level: 2 })).toContainText('Construisons');
  const site = JSON.parse(fs.readFileSync('src/data/site.json', 'utf8'));
  const open = site.calls.filter((c: { status: string }) => c.status === 'open');
  if (open.length === 0) await expect(section.getByText('Aucun appel ouvert pour le moment.')).toBeVisible();
  await section.getByRole('button', { name: 'Proposer un projet' }).click();
  await expect(page.locator('#contact-subject')).toHaveValue('Discuter d’un projet');
  await expect(page.locator('#contact-message')).toContainText('Je porte un projet');
});

test('le site publié ne contient pas l’administration', async () => {
  expect(fs.existsSync('dist/admin.html')).toBe(false);
  for (const file of fs.readdirSync('dist/assets')) expect(fs.readFileSync(`dist/assets/${file}`, 'utf8')).not.toContain('__admin');
});

test('administration : chargement, navigation, validation, sans écriture', async ({ page }) => {
  const before = fs.readFileSync('src/data/site.json', 'utf8');
  await page.goto(ADMIN);
  await expect(page.getByRole('heading', { name: 'Profil & contact' })).toBeVisible();
  for (const tab of ['Parcours', 'Certifications', 'Projets', 'Appels à participation', 'Write-ups CTF']) {
    await page.locator('.a-nav').getByRole('button', { name: tab }).click();
    await expect(page.locator('.a-heading h1')).toBeVisible();
  }
  await page.locator('.a-nav').getByRole('button', { name: 'Profil & contact' }).click();
  await page.getByLabel('Adresse e-mail').fill('invalide');
  await expect(page.getByText('Modifications non enregistrées')).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.locator('.a-alert')).toContainText('l’adresse e-mail n’est pas valide');
  expect(fs.readFileSync('src/data/site.json', 'utf8')).toBe(before);
});

test('administration : l’API refuse les requêtes sans clé valide', async ({ request }) => {
  expect((await request.get('http://127.0.0.1:5174/__admin/api/content')).status()).toBe(401);
  expect((await request.put('http://127.0.0.1:5174/__admin/api/content', { headers: { 'X-Admin-Token': 'faux', 'Content-Type': 'application/json' }, data: {} })).status()).toBe(401);
  expect((await request.get('http://127.0.0.1:5174/__admin/api/session', { headers: { Origin: 'https://site-malveillant.example' } })).status()).toBe(403);
});
