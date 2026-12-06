import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

test.beforeAll(() => { fs.mkdirSync('qa', { recursive: true }); });

test('accessibilité des quatre fiches projet', async ({ page }) => {
  const violations: unknown[] = [];
  for (const slug of ['fatcon', 'safemama', 'reprotect', 'cyberlab']) {
    await page.goto(`/#/projets/${slug}`);
    // Laisse le fondu d’entrée de la page se terminer avant de mesurer les contrastes.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    if (results.violations.length) violations.push({ slug, issues: results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })) });
  }
  expect(violations).toEqual([]);
});

test('accessibilité mobile, menu ouvert et certifications développées', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /Certifications & formation continue/ }).click();
  await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed')));
  await page.waitForTimeout(700);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  fs.writeFileSync('qa/axe-mobile.json', JSON.stringify(results.violations, null, 2));
  expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([]);
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await page.screenshot({ path: 'qa/mobile-menu.png' });
  const menuResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(menuResults.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
});

test('dialogue de contact accessible et absence de fausse confirmation', async ({ page }) => {
  await page.goto('/#contact');
  await page.locator('#contact-name').fill('Une entreprise');
  await page.locator('#contact-email').fill('recrutement@example.org');
  await page.locator('#contact-subject').selectOption('Une opportunité professionnelle');
  await page.locator('#contact-message').fill('Bonjour Noufou, nous souhaitons échanger au sujet de vos projets et de votre parcours.');
  await page.getByRole('button', { name: 'Préparer mon message' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([]);
  await page.screenshot({ path: 'qa/contact-dialog.png' });
});

test('inspection mobile des sections et fiche détaillée', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const id of ['projets', 'expertise', 'cyberlab', 'contact']) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(750);
    await page.screenshot({ path: `qa/mobile-${id}.png` });
  }
  await page.goto('/#/projets/safemama');
  await page.screenshot({ path: 'qa/mobile-detail.png' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Activer le thème clair' }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: 'qa/light-theme.png' });
});
