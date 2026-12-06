/**
 * Espace d'administration local — plugin Vite actif uniquement avec `npm run dev`.
 *
 * Il lit et écrit src/data/site.json et src/data/projects.json, et enregistre les
 * fichiers envoyés (photo, images de projet, CV) dans public/. Rien de ceci n'existe
 * dans le site publié : `vite build` ne contient ni l'API ni la page admin.
 *
 * Sécurité : un jeton aléatoire est généré à chaque démarrage. Il n'est remis
 * automatiquement qu'aux requêtes locales (127.0.0.1 / ::1) de même origine.
 * Depuis un autre appareil, il faut saisir la clé affichée dans le terminal.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'src/data/site.json');
const PROJECTS = path.join(ROOT, 'src/data/projects.json');
const BACKUPS = path.join(ROOT, '.admin-backups');
const MAX_UPLOAD = 8 * 1024 * 1024;

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > limit) { reject(new Error('Fichier trop volumineux (8 Mo maximum).')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const isLoopback = (req: IncomingMessage) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return false; } catch { return false; } }
  const site = req.headers['sec-fetch-site'];
  return !site || site === 'same-origin' || site === 'none';
}

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isStr = (v: unknown) => typeof v === 'string';
const isStrOrNull = (v: unknown) => v === null || typeof v === 'string';
const isStrArray = (v: unknown) => Array.isArray(v) && v.every(isStr);

/** Validation structurelle : protège les fichiers de données contre une écriture cassée. */
function validate(site: any, projects: any): string | null {
  if (!site || typeof site !== 'object' || Array.isArray(site)) return 'Configuration invalide.';
  for (const k of ['name', 'role', 'location', 'cvUrl']) if (!isStr(site[k])) return `Champ « ${k} » invalide.`;
  for (const k of ['email', 'github', 'linkedin', 'siteUrl', 'portrait']) if (!isStrOrNull(site[k])) return `Champ « ${k} » invalide.`;
  if (!site.certifications || !['obtained', 'completedCourses', 'inPreparation'].every((k) => Array.isArray(site.certifications[k]) && site.certifications[k].every((c: any) => c && isStr(c.name)))) return 'Certifications invalides.';
  if (!isStrArray(site.universalMetalResponsibilities)) return 'Missions Universal Metal invalides.';
  if (!Array.isArray(site.ctfWriteups) || !site.ctfWriteups.every((w: any) => w && isStr(w.title) && isStr(w.url))) return 'Write-ups invalides.';
  if (!Array.isArray(site.calls)) return 'Appels à participation invalides.';
  const callIds = new Set<string>();
  for (const c of site.calls) {
    if (!c || !isStr(c.id) || !slug.test(c.id) || callIds.has(c.id)) return `Identifiant d’appel invalide ou en double : « ${c?.id ?? ''} ».`;
    callIds.add(c.id);
    if (!isStr(c.title) || !['open', 'closed', 'draft'].includes(c.status) || !isStrArray(c.roles) || !isStrArray(c.skills)) return `Appel « ${c.id} » incomplet.`;
  }
  if (!Array.isArray(projects) || projects.length === 0) return 'Il faut au moins un projet.';
  const ids = new Set<string>();
  for (const p of projects) {
    if (!p || !isStr(p.id) || !slug.test(p.id) || ids.has(p.id)) return `Identifiant de projet invalide ou en double : « ${p?.id ?? ''} ».`;
    ids.add(p.id);
    if (!isStr(p.title) || !p.title.trim()) return `Le projet « ${p.id} » doit avoir un titre.`;
    if (!['backend', 'design', 'security'].includes(p.category)) return `Catégorie invalide pour « ${p.id} ».`;
    for (const k of ['stack', 'contributions', 'architecture']) if (!isStrArray(p[k])) return `Liste « ${k} » invalide pour « ${p.id} ».`;
  }
  return null;
}

function backup() {
  const dir = path.join(BACKUPS, new Date().toISOString().replace(/[:.]/g, '-'));
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(SITE, path.join(dir, 'site.json'));
  fs.copyFileSync(PROJECTS, path.join(dir, 'projects.json'));
  const all = fs.readdirSync(BACKUPS).sort();
  for (const old of all.slice(0, Math.max(0, all.length - 20))) fs.rmSync(path.join(BACKUPS, old), { recursive: true, force: true });
}

const writeAtomic = (file: string, data: string) => { const tmp = `${file}.tmp`; fs.writeFileSync(tmp, data); fs.renameSync(tmp, file); };

const signatures: Record<string, (b: Buffer) => boolean> = {
  png: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8,
  jpeg: (b) => b[0] === 0xff && b[1] === 0xd8,
  webp: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
  pdf: (b) => b.subarray(0, 5).toString() === '%PDF-'
};

export function adminPlugin(): Plugin {
  const token = process.env.ADMIN_KEY || crypto.randomBytes(18).toString('base64url');
  return {
    name: 'portfolio-admin',
    apply: 'serve',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        const addr = server.httpServer?.address();
        const port = typeof addr === 'object' && addr ? addr.port : 5173;
        setTimeout(() => {
          server.config.logger.info(`\n  \x1b[36m➜  Admin :\x1b[0m  http://localhost:${port}/admin.html`);
          server.config.logger.info(`  \x1b[2m   Clé (autre appareil uniquement) : ${token}\x1b[0m\n`);
        }, 50);
      });

      server.middlewares.use('/__admin/api', async (req, res) => {
        try {
          const url = new URL(req.url ?? '/', 'http://local');
          if (!sameOrigin(req)) return json(res, 403, { error: 'Origine refusée.' });

          if (url.pathname === '/session' && req.method === 'GET') {
            return isLoopback(req) ? json(res, 200, { token }) : json(res, 403, { error: 'Clé requise.', needsKey: true });
          }
          const provided = req.headers['x-admin-token'];
          if (typeof provided !== 'string' || provided.length !== token.length || !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(token))) {
            return json(res, 401, { error: 'Clé d’administration invalide.', needsKey: true });
          }

          if (url.pathname === '/content' && req.method === 'GET') {
            return json(res, 200, { site: JSON.parse(fs.readFileSync(SITE, 'utf8')), projects: JSON.parse(fs.readFileSync(PROJECTS, 'utf8')) });
          }

          if (url.pathname === '/content' && req.method === 'PUT') {
            if (!String(req.headers['content-type']).includes('application/json')) return json(res, 415, { error: 'JSON attendu.' });
            const body = JSON.parse((await readBody(req, 2 * 1024 * 1024)).toString('utf8'));
            const problem = validate(body.site, body.projects);
            if (problem) return json(res, 422, { error: problem });
            backup();
            writeAtomic(SITE, JSON.stringify(body.site, null, 2) + '\n');
            writeAtomic(PROJECTS, JSON.stringify(body.projects, null, 2) + '\n');
            return json(res, 200, { ok: true, savedAt: new Date().toISOString() });
          }

          if (url.pathname === '/upload' && req.method === 'POST') {
            const kind = url.searchParams.get('kind');
            const original = (url.searchParams.get('filename') ?? 'fichier').toLowerCase();
            const ext = original.split('.').pop() ?? '';
            const data = await readBody(req, MAX_UPLOAD);
            if (kind === 'cv') {
              if (ext !== 'pdf' || !signatures.pdf(data)) return json(res, 415, { error: 'Le CV doit être un fichier PDF.' });
              fs.writeFileSync(path.join(ROOT, 'public/cv/CV_Noufou_Zongo.pdf'), data);
              return json(res, 200, { path: '/cv/CV_Noufou_Zongo.pdf' });
            }
            if (kind === 'image') {
              if (!signatures[ext] || ext === 'pdf' || !signatures[ext](data)) return json(res, 415, { error: 'Formats acceptés : PNG, JPG ou WebP.' });
              const base = original.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image';
              const dir = path.join(ROOT, 'public/images/uploads');
              fs.mkdirSync(dir, { recursive: true });
              const name = `${base}-${Date.now().toString(36)}.${ext === 'jpeg' ? 'jpg' : ext}`;
              fs.writeFileSync(path.join(dir, name), data);
              return json(res, 200, { path: `/images/uploads/${name}` });
            }
            return json(res, 400, { error: 'Type d’envoi inconnu.' });
          }
          return json(res, 404, { error: 'Route inconnue.' });
        } catch (error) {
          return json(res, 500, { error: error instanceof Error ? error.message : 'Erreur inattendue.' });
        }
      });
    }
  };
}
