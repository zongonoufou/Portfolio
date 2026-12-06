import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

test.beforeAll(() => { fs.mkdirSync('qa', { recursive: true }); });

test('navigation, filtres et fiches de projet', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Building Secure Systems. Engineering Digital Solutions.');
  await expect(page.locator('.project-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Cybersécurité', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(2);
  await expect(page.locator('.project-card').first()).toContainText('REPROTECT');
  await page.getByRole('button', { name: 'Product design', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(1);
  await expect(page.locator('.project-card')).toContainText('SafeMama.AI');
  await page.getByRole('button', { name: 'Backend & IA', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'FATCON / FATO Emploi', exact: true }).click();
  await expect(page).toHaveURL(/#\/projets\/fatcon$/);
  await expect(page.locator('.detail-header h1')).toContainText('FATCON');
  await expect(page.getByRole('heading', { name: 'Le besoin avant le code.' })).toBeVisible();
  await expect(page.locator('.detail-header h1')).toBeFocused();
  await page.getByRole('button', { name: 'Échangeons' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact-subject')).toHaveValue('Discuter d’un projet');
  await expect(page.locator('#contact-message')).toHaveValue(/FATCON \/ FATO Emploi/);
  await page.locator('.desktop-nav').getByRole('link', { name: 'Projets' }).click();
  await expect(page.locator('#projects-title')).toBeInViewport();
});

test('chaque fiche est accessible directement et le périmètre reste honnête', async ({ page }) => {
  for (const [slug, title] of [['fatcon', 'FATCON / FATO Emploi'], ['safemama', 'SafeMama.AI'], ['reprotect', 'REPROTECT'], ['cyberlab', 'Cybersecurity Home Lab']]) {
    await page.goto(`/#/projets/${slug}`);
    await expect(page.locator('.detail-header h1')).toContainText(title);
    await expect(page.locator('.detail-contributions li')).not.toHaveCount(0);
    await expect(page.locator('.detail-pending').first()).toBeVisible();
    await expect(page.locator('.detail-header')).toBeInViewport();
  }
  await page.goto('/#/projets/reprotect');
  await expect(page.locator('.detail-main')).toContainText('Aucune fonctionnalité développée');
  await page.getByRole('link', { name: 'Retour aux projets' }).click();
  await expect(page.locator('.project-card')).toHaveCount(4);
});

test('laboratoire interactif accessible au clavier', async ({ page }) => {
  await page.goto('/#cyberlab');
  await page.getByRole('tab', { name: 'Analyse réseau' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('nmap -sV');
  await page.getByRole('tab', { name: 'Analyse réseau' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Détection' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Journaux système');
  await page.getByRole('tab', { name: 'Détection' }).press('Home');
  await expect(page.getByRole('tab', { name: 'Topologie' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Kali Linux');
  await page.getByRole('tab', { name: 'Topologie' }).press('End');
  await expect(page.getByRole('tab', { name: 'Détection' })).toBeFocused();
});

test('certifications distinguées sans inventer de titre', async ({ page }) => {
  await page.goto('/#parcours');
  const toggle = page.getByRole('button', { name: /Certifications & formation continue/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#certifications-content')).toContainText('Aucune certification renseignée');
  await expect(page.locator('#certifications-content')).toContainText('Aucune certification en préparation');
  await toggle.click();
  await expect(page.locator('#certifications-content')).toHaveCount(0);
});

test('préparation du contact, validation et téléchargement réel du brouillon', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByRole('button', { name: 'Préparer mon message' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.locator('#contact-name').evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
  await page.getByLabel('Votre nom', { exact: false }).fill('Équipe recrutement');
  await page.getByLabel('Votre e-mail', { exact: false }).fill('contact@example.org');
  await page.getByLabel('L’objet de votre message').selectOption('Une opportunité professionnelle');
  await page.locator('#contact-message').fill('Bonjour Noufou, nous aimerions échanger avec vous au sujet de votre parcours Backend.');
  await page.getByRole('button', { name: 'Préparer mon message' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Aucun message n’a été envoyé.');
  await expect(page.locator('#message-preview')).toHaveValue(/Équipe recrutement/);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Brouillon .eml', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('message-pour-noufou-zongo.eml');
  const data = fs.readFileSync((await download.path())!, 'utf8');
  expect(data).toContain('To: \r\n');
  expect(data).toContain('Content-Type: text/plain; charset=UTF-8');
  expect(data).toContain('Bonjour Noufou');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copier le message' }).click();
  await expect(page.getByRole('button', { name: 'Message copié' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Équipe recrutement');
  await page.getByRole('dialog').press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#contact-name')).toHaveValue('Équipe recrutement');
});

test('CV PDF présent et téléchargeable', async ({ page, request }) => {
  const response = await request.get('/cv/CV_Noufou_Zongo.pdf');
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF');
  await page.goto('/');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download CV' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('CV_Noufou_Zongo.pdf');
});

test('thème persistant et confidentialité', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Activer le thème clair' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: /Confidentialité/ }).click();
  await expect(page.getByRole('dialog')).toContainText('aucun outil');
  await page.getByRole('button', { name: 'Fermer la fenêtre' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Activer le thème sombre' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('aucun lien vide, aucune erreur JS et aucune requête externe', async ({ page }) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (req) => { if (!req.url().startsWith('http://127.0.0.1:4173') && !req.url().startsWith('data:')) external.push(req.url()); });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.locator('a[href=""], a[href="#"]').count()).toBe(0);
  const paths = await page.locator('img').evaluateAll((els) => els.map((img) => img.getAttribute('src')));
  for (const path of paths) {
    const result = await page.request.get(path!);
    expect(result.status(), path!).toBe(200);
  }
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

for (const width of [320, 375, 390, 430, 680, 768, 1024, 1440]) {
  test(`responsive sans débordement horizontal : ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: window.innerWidth }));
    expect(overflow.page).toBeLessThanOrEqual(overflow.viewport + 1);
    await page.goto('/#/projets/fatcon');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}

test('menu mobile, focus et navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await expect(page.getByRole('button', { name: 'Fermer le menu' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-navigation').getByRole('link', { name: /Projets/ })).toBeFocused();
  await page.locator('#mobile-navigation').getByRole('link', { name: /Contact/ }).click();
  await expect(page.locator('#mobile-navigation')).toHaveCount(0);
  await expect(page.locator('#contact-title')).toBeInViewport();
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});

test('audit accessibilité automatisé WCAG 2.1 AA : thème sombre', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed'));
  });
  await page.waitForTimeout(750);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  fs.writeFileSync('qa/axe-dark.json', JSON.stringify(results.violations, null, 2));
  expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([]);
});

test('audit accessibilité automatisé WCAG 2.1 AA : thème clair', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Activer le thème clair' }).click();
  await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed')));
  await page.waitForTimeout(750);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  fs.writeFileSync('qa/axe-light.json', JSON.stringify(results.violations, null, 2));
  expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([]);
});
