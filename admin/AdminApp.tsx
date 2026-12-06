import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, Award, BookOpen, BriefcaseBusiness, Check, CheckCircle2, Circle, ExternalLink, FileText, FolderKanban, KeyRound, Loader2, Megaphone, Save, UserRound } from 'lucide-react';
import { api, NeedsKey } from './api';
import type { Content } from './api';
import { Area, Repeater, Select, StringList, Text, Upload } from './fields';
import type { Credential, ParticipationCall, SiteConfig, Writeup } from '../src/data/config';
import type { ProjectCategory, ProjectData } from '../src/data/projects';

type Tab = 'profil' | 'parcours' | 'certifications' | 'projets' | 'appels' | 'writeups';
const tabs: { id: Tab; label: string; icon: typeof UserRound }[] = [
  { id: 'profil', label: 'Profil & contact', icon: UserRound },
  { id: 'parcours', label: 'Parcours', icon: BriefcaseBusiness },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'projets', label: 'Projets', icon: FolderKanban },
  { id: 'appels', label: 'Appels à participation', icon: Megaphone },
  { id: 'writeups', label: 'Write-ups CTF', icon: FileText }
];

const toSlug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const uniqueSlug = (base: string, taken: string[]) => { let s = toSlug(base) || 'element'; let n = 2; const root = s; while (taken.includes(s)) s = `${root}-${n++}`; return s; };
const nullable = (v: string) => (v.trim() ? v.trim() : null);
const isUrl = (v: string | null | undefined) => { if (!v) return true; try { return ['https:', 'http:'].includes(new URL(v).protocol); } catch { return false; } };
const urlError = (v: string | null | undefined) => (isUrl(v) ? null : 'Adresse invalide : elle doit commencer par https://');

function validate({ site, projects }: Content): string[] {
  const e: string[] = [];
  if (site.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) e.push('Profil : l’adresse e-mail n’est pas valide.');
  for (const [k, label] of [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['siteUrl', 'Adresse du site']] as const) if (!isUrl(site[k])) e.push(`Profil : ${label} doit commencer par https://`);
  projects.forEach((p) => {
    if (!p.title.trim()) e.push(`Projets : un projet n’a pas de titre.`);
    const l = site.projectLinks[p.id];
    if (l && (!isUrl(l.github) || !isUrl(l.demo))) e.push(`Projets : lien invalide pour « ${p.title} ».`);
  });
  site.calls.forEach((c) => { if (!c.title.trim()) e.push('Appels : un appel n’a pas de titre.'); if (c.status === 'open' && !c.summary.trim()) e.push(`Appels : « ${c.title} » est ouvert mais sans résumé.`); });
  (['obtained', 'completedCourses', 'inPreparation'] as const).forEach((k) => site.certifications[k].forEach((c) => { if (!c.name.trim()) e.push('Certifications : un intitulé est vide.'); if (!isUrl(c.url)) e.push(`Certifications : lien invalide pour « ${c.name} ».`); }));
  site.ctfWriteups.forEach((w) => { if (!w.title.trim() || !w.url) e.push('Write-ups : titre et lien sont obligatoires.'); else if (!isUrl(w.url)) e.push(`Write-ups : lien invalide pour « ${w.title} ».`); });
  return e;
}

export function AdminApp() {
  const [state, setState] = useState<'loading' | 'key' | 'ready' | 'error'>('loading');
  const [content, setContent] = useState<Content | null>(null);
  const [saved, setSaved] = useState('');
  const [tab, setTab] = useState<Tab>(() => (location.hash.slice(1) as Tab) || 'profil');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [keyInput, setKeyInput] = useState('');
  const [fatal, setFatal] = useState('');

  const boot = useCallback(async () => {
    setState('loading');
    try {
      await api.connect();
      const data = await api.load();
      setContent(data); setSaved(JSON.stringify(data)); setState('ready');
    } catch (e) {
      if (e instanceof NeedsKey) { api.forgetKey(); setState('key'); }
      else { setFatal(e instanceof Error ? e.message : String(e)); setState('error'); }
    }
  }, []);
  useEffect(() => { void boot(); }, [boot]);
  useEffect(() => { history.replaceState(null, '', `#${tab}`); window.scrollTo({ top: 0 }); }, [tab]);

  const dirty = content !== null && JSON.stringify(content) !== saved;
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = useCallback(async () => {
    if (!content || saving) return;
    const problems = validate(content);
    setErrors(problems);
    if (problems.length) { setToast({ kind: 'error', text: `${problems.length} point${problems.length > 1 ? 's' : ''} à corriger avant d’enregistrer.` }); return; }
    setSaving(true);
    try {
      await api.save(content);
      setSaved(JSON.stringify(content));
      setToast({ kind: 'ok', text: 'Enregistré. Le site est mis à jour.' });
    } catch (e) {
      if (e instanceof NeedsKey) { api.forgetKey(); setState('key'); }
      setToast({ kind: 'error', text: e instanceof Error ? e.message : 'Échec de l’enregistrement.' });
    } finally { setSaving(false); }
  }, [content, saving]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); void save(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4200); return () => clearTimeout(t); }, [toast]);

  if (state === 'loading') return <div className="a-center"><Loader2 className="a-spin" size={26}/><p>Chargement de l’espace d’administration…</p></div>;
  if (state === 'error') return <div className="a-center"><AlertTriangle size={26}/><h1>Impossible de charger les données</h1><p>{fatal}</p><p className="a-muted">L’espace d’administration fonctionne uniquement avec <code>npm run dev</code>.</p><button className="a-btn a-btn-primary" onClick={() => void boot()}>Réessayer</button></div>;
  if (state === 'key') return <div className="a-center"><form className="a-gate" onSubmit={(e) => { e.preventDefault(); api.setKey(keyInput); void boot(); }}>
    <KeyRound size={26}/><h1>Clé d’administration</h1>
    <p>Vous ouvrez l’administration depuis un autre appareil. Saisissez la clé affichée dans le terminal où tourne <code>npm run dev</code>.</p>
    <input value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder="Clé affichée dans le terminal" autoFocus aria-label="Clé d’administration"/>
    <button className="a-btn a-btn-primary" disabled={!keyInput.trim()}>Se connecter</button>
  </form></div>;
  if (!content) return null;

  const { site, projects } = content;
  const setSite = (patch: Partial<SiteConfig>) => setContent((c) => c && ({ ...c, site: { ...c.site, ...patch } }));
  const setProjects = (next: ProjectData[]) => setContent((c) => c && ({ ...c, projects: next }));

  return <div className="a-shell">
    <header className="a-top">
      <div className="a-brand"><span className="a-mark">N.</span><span><strong>Administration</strong><small>Portfolio · {site.name}</small></span></div>
      <div className="a-top-actions">
        <span className={`a-status ${dirty ? 'dirty' : ''}`} role="status">{dirty ? <><Circle size={9} fill="currentColor"/>Modifications non enregistrées</> : <><Check size={14}/>Tout est enregistré</>}</span>
        <a className="a-btn a-btn-ghost" href="/" target="_blank" rel="noreferrer"><ExternalLink size={15}/>Voir le site</a>
        <button className="a-btn a-btn-primary" onClick={() => void save()} disabled={saving || !dirty} title="Ctrl + S">{saving ? <Loader2 size={15} className="a-spin"/> : <Save size={15}/>}Enregistrer</button>
      </div>
    </header>
    <div className="a-layout">
      <nav className="a-nav" aria-label="Sections">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? 'active' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}><Icon size={17} strokeWidth={1.6}/>{label}{id === 'appels' && site.calls.some((c) => c.status === 'open') && <span className="a-dot"/>}</button>)}
        <div className="a-nav-help"><BookOpen size={15}/><p>Les modifications sont écrites dans <code>src/data/</code>. Après enregistrement : <code>npm run build</code>, puis publiez.</p></div>
      </nav>
      <main className="a-main">
        {errors.length > 0 && <div className="a-alert" role="alert"><AlertTriangle size={18}/><div><strong>À corriger avant d’enregistrer</strong><ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul></div></div>}

        {tab === 'profil' && <>
          <Heading title="Profil & contact" text="Vos coordonnées, votre photo, votre CV et l’envoi du formulaire de contact."/>
          <Checklist site={site}/>
          <Panel title="Coordonnées">
            <Text label="Adresse e-mail" type="email" value={site.email} onChange={(v) => setSite({ email: nullable(v) })} placeholder="prenom.nom@exemple.com" error={site.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) ? 'Adresse e-mail invalide.' : null}/>
            <Text label="Localisation" value={site.location} onChange={(v) => setSite({ location: v })}/>
            <Text label="Profil GitHub" value={site.github} onChange={(v) => setSite({ github: nullable(v) })} placeholder="https://github.com/votre-profil" error={urlError(site.github)}/>
            <Text label="Profil LinkedIn" value={site.linkedin} onChange={(v) => setSite({ linkedin: nullable(v) })} placeholder="https://www.linkedin.com/in/votre-profil" error={urlError(site.linkedin)}/>
          </Panel>
          <Panel title="Envoi direct du formulaire de contact" text="Optionnel. Sans service configuré, le formulaire prépare un brouillon (copie, fichier .eml ou messagerie).">
            <Text label="Identifiant Formspree" value={site.contactForm.formspreeId} onChange={(v) => setSite({ contactForm: { ...site.contactForm, formspreeId: nullable(v.replace(/^https?:\/\/formspree\.io\/f\//, '')) } })} placeholder="ex. xabcdwxy" hint="formspree.io → New Form → copiez la fin de l’URL (ou collez l’URL entière)."/>
            <Text label="Clé Web3Forms (alternative)" value={site.contactForm.web3formsKey} onChange={(v) => setSite({ contactForm: { ...site.contactForm, web3formsKey: nullable(v) } })} placeholder="ex. 1a2b3c4d-…" hint="web3forms.com → clé gratuite reçue par e-mail."/>
          </Panel>
          <Panel title="Photo et CV">
            <Upload label="Photo professionnelle" kind="image" accept="image/png,image/jpeg,image/webp" value={site.portrait} onChange={(p) => setSite({ portrait: p })} hint="Format portrait conseillé (≈ 600 × 680 px). Affichée dans la section À propos."/>
            <Text label="Description de la photo (accessibilité)" value={site.portraitAlt} onChange={(v) => setSite({ portraitAlt: v })} wide/>
            <Upload label="CV (PDF)" kind="cv" accept="application/pdf" value={site.cvUrl} onChange={(p) => p && setSite({ cvUrl: p })} hint="Remplace le CV téléchargé par le bouton « Download CV »."/>
          </Panel>
          <Panel title="Identité et référencement">
            <Text label="Nom affiché" value={site.name} onChange={(v) => setSite({ name: v })}/>
            <Text label="Adresse publique du site" value={site.siteUrl} onChange={(v) => setSite({ siteUrl: nullable(v)?.replace(/\/$/, '') ?? null })} placeholder="https://noufou-zongo.dev" hint="À renseigner une fois le site en ligne : active le sitemap et les aperçus de partage." error={urlError(site.siteUrl)}/>
            <Text label="Positionnement" value={site.role} onChange={(v) => setSite({ role: v })} wide/>
          </Panel>
        </>}

        {tab === 'parcours' && <>
          <Heading title="Parcours" text="Les périodes s’affichent dans la frise. Laissez vide ce que vous ne souhaitez pas afficher."/>
          <Panel title="Périodes">
            <Text label="Licence en Génie Informatique — UAUBEN" value={site.experienceDates.education} onChange={(v) => setSite({ experienceDates: { ...site.experienceDates, education: nullable(v) } })} placeholder="ex. 2021 — 2024"/>
            <Text label="Universal Metal" value={site.experienceDates.universalMetal} onChange={(v) => setSite({ experienceDates: { ...site.experienceDates, universalMetal: nullable(v) } })} placeholder="ex. Juin — Septembre 2024"/>
            <Text label="Développement Web" value={site.experienceDates.web} onChange={(v) => setSite({ experienceDates: { ...site.experienceDates, web: nullable(v) } })} placeholder="ex. Depuis 2022"/>
          </Panel>
          <Panel title="Missions chez Universal Metal" text="Une mission par ligne, formulée avec un verbe d’action.">
            <StringList label="Missions" items={site.universalMetalResponsibilities} onChange={(v) => setSite({ universalMetalResponsibilities: v })} placeholder="ex. Administration du parc informatique et des comptes utilisateurs"/>
          </Panel>
        </>}

        {tab === 'certifications' && <>
          <Heading title="Certifications & formations" text="Trois statuts bien distincts : obtenu, terminé, en préparation. Ne déplacez une certification dans « obtenues » qu’une fois acquise."/>
          {([['obtained', 'Certifications obtenues', 'Ajouter une certification obtenue'], ['completedCourses', 'Formations terminées', 'Ajouter une formation terminée'], ['inPreparation', 'Certifications en préparation', 'Ajouter une certification en préparation']] as const).map(([key, title, add]) =>
            <Panel key={key} title={title} count={site.certifications[key].length}>
              <Repeater<Credential> items={site.certifications[key]} onChange={(v) => setSite({ certifications: { ...site.certifications, [key]: v } })}
                create={() => ({ name: '' })} title={(c) => c.name} subtitle={(c) => [c.issuer, c.date].filter(Boolean).join(' · ')} addLabel={add} empty="Aucune entrée pour le moment."
                render={(c, up) => <div className="a-grid">
                  <Text label="Intitulé" value={c.name} onChange={(v) => up({ name: v })} placeholder="ex. Cisco CCNA — Introduction to Networks"/>
                  <Text label="Organisme" value={c.issuer} onChange={(v) => up({ issuer: v || undefined })} placeholder="ex. Cisco Networking Academy"/>
                  <Text label={key === 'inPreparation' ? 'Objectif (date)' : 'Date'} value={c.date} onChange={(v) => up({ date: v || undefined })} placeholder="ex. Mars 2025"/>
                  <Text label="Lien de vérification" value={c.url} onChange={(v) => up({ url: v || undefined })} placeholder="https://…" error={urlError(c.url)}/>
                </div>}/>
            </Panel>)}
        </>}

        {tab === 'projets' && <>
          <Heading title="Projets" text="L’ordre de la liste est l’ordre d’affichage. Le premier projet est mis en avant en grand format."/>
          <Repeater<ProjectData> items={projects} onChange={setProjects} addLabel="Ajouter un projet" empty="Aucun projet."
            title={(p) => p.title} subtitle={(p) => `${p.status || 'État à préciser'} · /#/projets/${p.id}`}
            create={() => ({ id: uniqueSlug('nouveau-projet', projects.map((p) => p.id)), title: 'Nouveau projet', category: 'backend', eyebrow: '', summary: '', image: '/images/fatcon-preview.svg', imageAlt: '', stack: [], status: 'En cours', role: '', context: '', approach: '', contributions: [], architecture: [], outcome: '', color: 'blue' })}
            duplicate={(p) => ({ ...p, id: uniqueSlug(`${p.id}-copie`, projects.map((x) => x.id)), title: `${p.title} (copie)` })}
            render={(p, up) => {
              const links = site.projectLinks[p.id] ?? { github: null, demo: null };
              const setLinks = (patch: Partial<typeof links>) => setSite({ projectLinks: { ...site.projectLinks, [p.id]: { ...links, ...patch } } });
              const renameId = (raw: string) => {
                const next = toSlug(raw);
                if (!next || next === p.id || projects.some((x) => x.id === next)) return;
                setContent((c) => {
                  if (!c) return c;
                  const { [p.id]: moved, ...rest } = c.site.projectLinks;
                  return {
                    projects: c.projects.map((x) => x.id === p.id ? { ...x, id: next } : x),
                    site: { ...c.site, projectLinks: { ...rest, [next]: moved ?? { github: null, demo: null } }, calls: c.site.calls.map((k) => k.projectId === p.id ? { ...k, projectId: next } : k) }
                  };
                });
              };
              return <>
                <div className="a-grid">
                  <Text label="Titre" value={p.title} onChange={(v) => up({ title: v })}/>
                  <Text label="Accroche (petite ligne au-dessus du titre)" value={p.eyebrow} onChange={(v) => up({ eyebrow: v.toUpperCase() })} placeholder="ex. BACKEND ENGINEERING · SANTÉ"/>
                  <Select<ProjectCategory> label="Filtre" value={p.category} onChange={(v) => up({ category: v })} options={[{ value: 'backend', label: 'Backend & IA' }, { value: 'security', label: 'Cybersécurité' }, { value: 'design', label: 'Product design' }]}/>
                  <Text label="État réel du projet" value={p.status} onChange={(v) => up({ status: v })} placeholder="ex. En développement, Prototype, Terminé"/>
                  <Text label="Mon rôle" value={p.role} onChange={(v) => up({ role: v })} wide/>
                  <Area label="Résumé (carte)" value={p.summary} onChange={(v) => up({ summary: v })} rows={2}/>
                </div>
                <h4 className="a-sub">Étude de cas</h4>
                <div className="a-grid">
                  <Area label="Le contexte — quel problème ?" value={p.context} onChange={(v) => up({ context: v })}/>
                  <Area label="L’approche — quelle solution ?" value={p.approach} onChange={(v) => up({ approach: v })}/>
                  <StringList label="Contributions concrètes" items={p.contributions} onChange={(v) => up({ contributions: v })} placeholder="ex. Conception des API REST avec FastAPI"/>
                  <StringList label="Architecture (étapes du schéma)" items={p.architecture} onChange={(v) => up({ architecture: v })} placeholder="ex. API FastAPI"/>
                  <StringList label="Technologies" items={p.stack} onChange={(v) => up({ stack: v })} placeholder="ex. PostgreSQL"/>
                  <Area label="Bilan — résultats réels" value={p.outcome} onChange={(v) => up({ outcome: v })}/>
                  <Area label="Note de transparence (optionnelle)" value={p.disclosure} onChange={(v) => up({ disclosure: v || undefined })} rows={2}/>
                </div>
                <h4 className="a-sub">Visuel et liens</h4>
                <div className="a-grid">
                  <Upload label="Image du projet" kind="image" accept="image/png,image/jpeg,image/webp" value={p.image} onChange={(path) => up({ image: path ?? '/images/fatcon-preview.svg' })} hint="Format paysage conseillé : 1000 × 620 px (capture d’écran ou maquette)."/>
                  <Text label="Description de l’image" value={p.imageAlt} onChange={(v) => up({ imageAlt: v })} wide/>
                  <Select<string> label="Couleur d’accent" value={p.color} onChange={(v) => up({ color: v })} options={[{ value: 'blue', label: 'Bleu' }, { value: 'lavender', label: 'Lavande' }, { value: 'sand', label: 'Sable' }, { value: 'sage', label: 'Sauge' }]}/>
                  <IdField value={p.id} onCommit={renameId}/>
                  <Text label="Dépôt GitHub" value={links.github} onChange={(v) => setLinks({ github: nullable(v) })} placeholder="https://github.com/…" error={urlError(links.github)}/>
                  <Text label="Démonstration en ligne" value={links.demo} onChange={(v) => setLinks({ demo: nullable(v) })} placeholder="https://…" error={urlError(links.demo)}/>
                </div>
              </>;
            }}/>
        </>}

        {tab === 'appels' && <>
          <Heading title="Appels à participation" text="Publiez les projets pour lesquels vous recherchez des contributeurs. Les visiteurs candidatent via le formulaire de contact, pré-rempli avec le projet et le profil choisi."/>
          <Repeater<ParticipationCall> items={site.calls} onChange={(v) => setSite({ calls: v })} addLabel="Créer un appel à participation" empty="Aucun appel. Le site affiche alors « Aucun appel ouvert pour le moment » et l’encart « Proposer un projet »."
            title={(c) => c.title} subtitle={(c) => [c.deadline ? `Jusqu’au ${c.deadline}` : 'Sans date limite', c.roles.length ? `${c.roles.length} profil(s)` : ''].filter(Boolean).join(' · ')}
            badge={(c) => <span className={`a-badge ${c.status}`}>{c.status === 'open' ? 'Ouvert' : c.status === 'closed' ? 'Clôturé' : 'Brouillon'}</span>}
            create={() => ({ id: uniqueSlug('appel', site.calls.map((c) => c.id)), title: 'Nouvel appel à participation', status: 'draft', projectId: null, summary: '', description: '', roles: [], skills: [], commitment: '', location: 'À distance', deadline: null })}
            duplicate={(c) => ({ ...c, id: uniqueSlug(`${c.id}-copie`, site.calls.map((x) => x.id)), title: `${c.title} (copie)`, status: 'draft' })}
            render={(c, up) => <div className="a-grid">
              <Text label="Titre de l’appel" value={c.title} onChange={(v) => up({ title: v })} placeholder="ex. Contributeurs recherchés pour REPROTECT" wide/>
              <Select<ParticipationCall['status']> label="Statut" value={c.status} onChange={(v) => up({ status: v })} options={[{ value: 'draft', label: 'Brouillon — non visible' }, { value: 'open', label: 'Ouvert — visible, candidatures possibles' }, { value: 'closed', label: 'Clôturé — visible en archive' }]}/>
              <Select<string> label="Projet lié (optionnel)" value={c.projectId ?? ''} onChange={(v) => up({ projectId: v || null })} options={[{ value: '', label: 'Aucun' }, ...projects.map((p) => ({ value: p.id, label: p.title }))]}/>
              <Area label="Résumé (2 phrases)" value={c.summary} onChange={(v) => up({ summary: v })} rows={2} placeholder="Ce que vous construisez et pourquoi vous cherchez du renfort."/>
              <Area label="Description détaillée (bouton « En savoir plus »)" value={c.description} onChange={(v) => up({ description: v })} rows={4}/>
              <StringList label="Profils recherchés" items={c.roles} onChange={(v) => up({ roles: v })} placeholder="ex. Développeur·se Frontend React" hint="S’il y en a plusieurs, le visiteur choisit le sien avant de candidater."/>
              <StringList label="Compétences utiles" items={c.skills} onChange={(v) => up({ skills: v })} placeholder="ex. TypeScript"/>
              <Text label="Engagement" value={c.commitment} onChange={(v) => up({ commitment: v })} placeholder="ex. Bénévole · 4 h / semaine"/>
              <Text label="Lieu / format" value={c.location} onChange={(v) => up({ location: v })} placeholder="ex. À distance, Ouagadougou"/>
              <Text label="Date limite (optionnelle)" type="date" value={c.deadline} onChange={(v) => up({ deadline: v || null })} hint="Passé cette date, l’appel est automatiquement affiché comme clôturé."/>
            </div>}/>
        </>}

        {tab === 'writeups' && <>
          <Heading title="Write-ups & notes techniques" text="Liens vers vos comptes rendus publiés (blog, GitHub, Medium…). Ils apparaissent dans la section Cyber Lab."/>
          <Repeater<Writeup> items={site.ctfWriteups} onChange={(v) => setSite({ ctfWriteups: v })} addLabel="Ajouter un write-up" empty="Aucun write-up publié pour le moment."
            create={() => ({ title: '', description: '', url: '' })} title={(w) => w.title} subtitle={(w) => w.url}
            render={(w, up) => <div className="a-grid">
              <Text label="Titre" value={w.title} onChange={(v) => up({ title: v })} placeholder="ex. TryHackMe — Blue (Windows, EternalBlue)"/>
              <Text label="Lien" value={w.url} onChange={(v) => up({ url: v })} placeholder="https://…" error={urlError(w.url)}/>
              <Area label="Description" value={w.description} onChange={(v) => up({ description: v })} rows={2}/>
            </div>}/>
        </>}
      </main>
    </div>
    {toast && <div className={`a-toast ${toast.kind}`} role="status">{toast.kind === 'ok' ? <CheckCircle2 size={17}/> : <AlertTriangle size={17}/>}{toast.text}</div>}
  </div>;
}

function Heading({ title, text }: { title: string; text: string }) {
  return <div className="a-heading"><h1>{title}</h1><p>{text}</p></div>;
}
function Panel({ title, text, children, count }: { title: string; text?: string; children: ReactNode; count?: number }) {
  return <section className="a-panel"><div className="a-panel-head"><h2>{title}{count !== undefined && <span className="a-count">{count}</span>}</h2>{text && <p>{text}</p>}</div><div className="a-grid">{children}</div></section>;
}
function Checklist({ site }: { site: SiteConfig }) {
  const items: [string, boolean][] = [
    ['Adresse e-mail', Boolean(site.email)], ['GitHub', Boolean(site.github)], ['LinkedIn', Boolean(site.linkedin)],
    ['Photo', Boolean(site.portrait)], ['Envoi du formulaire', Boolean(site.contactForm.formspreeId || site.contactForm.web3formsKey)],
    ['Certifications', site.certifications.obtained.length + site.certifications.completedCourses.length + site.certifications.inPreparation.length > 0],
    ['Adresse du site', Boolean(site.siteUrl)]
  ];
  const done = items.filter(([, ok]) => ok).length;
  return <section className="a-checklist" aria-label="Éléments à compléter">
    <div><strong>{done} / {items.length} éléments renseignés</strong><span className="a-progress"><span style={{ width: `${(done / items.length) * 100}%` }}/></span></div>
    <ul>{items.map(([label, ok]) => <li key={label} className={ok ? 'ok' : ''}>{ok ? <CheckCircle2 size={14}/> : <Circle size={14}/>}{label}</li>)}</ul>
  </section>;
}

/** Identifiant d'URL : appliqué à la sortie du champ pour éviter les renommages à chaque frappe. */
function IdField({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return <Text label="Adresse de la page" value={draft} onChange={(v) => setDraft(toSlug(v.replace(/\s/g, '-')) + (v.endsWith('-') ? '-' : ''))}
    hint={<>/#/projets/<b>{draft || '…'}</b> — modifiez-la avant de partager le lien.</>}
    onBlur={() => { const v = draft.replace(/-+$/, ''); if (v && v !== value) onCommit(v); else setDraft(value); }}/>;
}
