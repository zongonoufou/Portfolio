import { useState } from 'react';
import { ArrowUpRight, Award, BookOpen, BriefcaseBusiness, ChevronDown, GraduationCap, Milestone } from 'lucide-react';
import { safeUrl, site } from '../data/config';
import type { Credential } from '../data/config';
import { SectionLabel } from './ui';

function CredentialList({ items, empty }: { items: Credential[]; empty: string }) {
  if (!items.length) return <p className="credential-empty">{empty}</p>;
  return <ul className="credential-list">{items.map((item, i) => <li key={`${item.name}-${i}`}><strong>{item.name}</strong>{item.issuer && <span>{item.issuer}</span>}{item.date && <span>{item.date}</span>}{safeUrl(item.url) && <a href={safeUrl(item.url)} target="_blank" rel="noopener noreferrer">Vérifier<ArrowUpRight size={13}/><span className="sr-only"> (nouvel onglet)</span></a>}</li>)}</ul>;
}

export function Journey() {
  const certs = site.certifications;
  const certTotal = certs.obtained.length + certs.completedCourses.length + certs.inPreparation.length;
  const [certOpen, setCertOpen] = useState(certTotal > 0);
  const entries = [
    { icon: GraduationCap, type: 'FORMATION', title: 'Licence en Génie Informatique', organization: 'Université Aube Nouvelle · UAUBEN', description: 'Un socle en ingénierie informatique pour penser le logiciel, les systèmes et les réseaux.', date: site.experienceDates.education },
    { icon: BriefcaseBusiness, type: 'EXPÉRIENCE · INFORMATIQUE & RÉSEAUX', title: 'Universal Metal', organization: 'Environnement professionnel', description: 'Une expérience en informatique et réseaux en entreprise.', date: site.experienceDates.universalMetal, details: site.universalMetalResponsibilities },
    { icon: BracesIcon, type: 'DÉVELOPPEMENT WEB', title: 'De la conception au développement', organization: 'Projets logiciels & expériences Web', description: 'Une pratique du développement Web nourrie par les projets Backend et les interfaces présentés dans ce portfolio.', date: site.experienceDates.web }
  ];
  return <section className="section journey-section container" id="parcours" aria-labelledby="journey-title">
    <div className="journey-layout">
      <div className="journey-heading"><SectionLabel number="04">PARCOURS</SectionLabel><h2 id="journey-title">Le terrain.<br/>L’apprentissage.<br/>La progression<span className="accent-text">.</span></h2><p>Un parcours qui relie formation, pratique du développement et environnements informatiques.</p><span className="journey-location mono">OUAGADOUGOU, BURKINA FASO</span></div>
      <div className="timeline">{entries.map(({ icon: Icon, ...entry }) => <article className="timeline-entry" key={entry.title} data-reveal><span className="timeline-node"><Icon size={17} strokeWidth={1.5}/></span><div className="timeline-meta mono">{entry.type}{entry.date && <span>{entry.date}</span>}</div><h3>{entry.title}</h3><span className="timeline-organization">{entry.organization}</span><p>{entry.description}</p>{entry.details && entry.details.length > 0 && <ul>{entry.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}</article>)}</div>
    </div>
    <div className={`certifications-panel ${certOpen ? 'is-open' : ''}`} id="certifications">
      <button className="certifications-toggle" aria-expanded={certOpen} aria-controls="certifications-content" onClick={() => setCertOpen(!certOpen)}><span className="certification-heading-icon"><Award size={24} strokeWidth={1.4}/></span><span><strong>Certifications & formation continue</strong><small>Des acquis vérifiables, une progression transparente.</small></span>{certTotal === 0 ? <span className="certifications-label mono">LEARN. BUILD. REPEAT.</span> : <span className="certifications-counts mono" aria-label={`${certs.obtained.length} obtenue(s), ${certs.completedCourses.length} formation(s) terminée(s), ${certs.inPreparation.length} en préparation`}><span><b>{certs.obtained.length}</b> OBTENUES</span><span><b>{certs.completedCourses.length}</b> TERMINÉES</span><span><b>{certs.inPreparation.length}</b> EN PRÉPARATION</span></span>}<ChevronDown size={21}/></button>
      {certOpen && <div className="certifications-content" id="certifications-content">
        <div><Award size={20}/><span className="credential-status mono">OBTENUES</span><h3>Certifications</h3><CredentialList items={site.certifications.obtained} empty="Aucune certification renseignée à ce jour."/></div>
        <div><BookOpen size={20}/><span className="credential-status mono">TERMINÉES</span><h3>Formations suivies</h3><CredentialList items={site.certifications.completedCourses} empty="Les formations terminées seront ajoutées avec leurs justificatifs."/></div>
        <div><Milestone size={20}/><span className="credential-status mono">EN PRÉPARATION</span><h3>Prochaines étapes</h3><CredentialList items={site.certifications.inPreparation} empty="Aucune certification en préparation annoncée. Les objectifs seront précisés ici."/></div>
      </div>}
    </div>
  </section>;
}

function BracesIcon({ size = 17, strokeWidth = 1.5 }: { size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/></svg>;
}
