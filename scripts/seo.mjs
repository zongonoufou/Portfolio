import fs from 'node:fs';

const config = JSON.parse(fs.readFileSync(new URL('../src/data/site.json', import.meta.url), 'utf8'));
const dist = new URL('../dist/', import.meta.url);
const validUrl = (value) => {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : null; } catch { return null; }
};
const siteUrl = config.siteUrl ? validUrl(config.siteUrl)?.replace(/\/$/, '') : null;
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const sameAs = [config.github, config.linkedin].map(validUrl).filter(Boolean);
const person = {
  '@context': 'https://schema.org', '@type': 'Person',
  name: config.name,
  jobTitle: 'Software Engineer · Backend Developer',
  description: 'Ingénierie Backend, infrastructures réseau et apprentissage de la cybersécurité défensive.',
  address: { '@type': 'PostalAddress', addressLocality: 'Ouagadougou', addressCountry: 'BF' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Université Aube Nouvelle de Ouagadougou' },
  ...(siteUrl ? { url: `${siteUrl}/` } : {}),
  ...(sameAs.length ? { sameAs } : {})
};
let html = fs.readFileSync(new URL('index.html', dist), 'utf8');
let extra = `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`;
if (siteUrl) {
  extra += `\n<link rel="canonical" href="${xml(siteUrl)}/"/>\n<meta property="og:url" content="${xml(siteUrl)}/"/>`;
  html = html.replace('content="/images/social-preview.png"', `content="${xml(siteUrl)}/images/social-preview.png"`);
}
fs.writeFileSync(new URL('index.html', dist), html.replace('</head>', `${extra}\n</head>`));
fs.writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : '# Ajouter siteUrl dans src/data/site.json pour publier le sitemap.\n'}`);
fs.writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${siteUrl ? `  <url><loc>${xml(siteUrl)}/</loc></url>\n` : '  <!-- Aucun domaine inventé. Le build ajoutera la page d’accueil lorsque siteUrl sera renseigné. -->\n'}</urlset>\n`);
console.log(siteUrl ? `SEO : canonical, Open Graph, robots et sitemap générés pour ${siteUrl}.` : 'SEO : métadonnées et données structurées générées. Domaine non renseigné : sitemap sans URL fictive.');
