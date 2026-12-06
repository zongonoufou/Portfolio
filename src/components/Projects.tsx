import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projectCount, projects } from '../data/projects';
import type { Project, ProjectCategory } from '../data/projects';
import { SectionLabel } from './ui';

const filters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Tous les projets' },
  { id: 'backend', label: 'Backend & IA' },
  { id: 'security', label: 'Cybersécurité' },
  { id: 'design', label: 'Product design' }
];

function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return <article className={`project-card spotlight project-${project.color} ${featured ? 'project-featured' : ''}`} data-reveal>
    <a className="project-image-link" href={`#/projets/${project.id}`} tabIndex={-1} aria-hidden="true">
      <img src={project.image} width="1000" height="620" loading="lazy" decoding="async" alt=""/>
      <span className="project-image-index">{project.number} / PROJECT</span>
      <span className="project-image-open"><ArrowUpRight size={21}/></span>
    </a>
    <div className="project-card-body">
      <div className="project-card-meta"><span className="project-eyebrow">{project.eyebrow}</span><span className="project-status-pill"><span/>{project.status}</span></div>
      <h3><a href={`#/projets/${project.id}`}>{project.title}<ArrowUpRight size={22} strokeWidth={1.5}/></a></h3>
      <p>{project.summary}</p>
      {featured && <dl className="project-featured-facts"><div><dt className="mono">MON RÔLE</dt><dd>{project.role}</dd></div><div><dt className="mono">APPROCHE</dt><dd>{project.architecture.slice(0, 3).join(' → ')}</dd></div></dl>}
      <div className="project-card-footer"><div className="tag-list">{project.stack.map((tech) => <span key={tech} className="tag">{tech}</span>)}</div><a className="project-detail-hint" href={`#/projets/${project.id}`} tabIndex={-1} aria-hidden="true">{featured && <span>Étude de cas</span>}<ArrowRight size={17}/></a></div>
    </div>
  </article>;
}

export function Projects() {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const visible = projects.filter((p) => filter === 'all' || p.category === filter);
  const showFeatured = filter === 'all' && visible.length > 1;
  const [first, ...rest] = visible;
  return <section className="section projects-section container" id="projets" aria-labelledby="projects-title">
    <SectionLabel number="01">PROJETS SÉLECTIONNÉS</SectionLabel>
    <div className="section-heading-row">
      <h2 id="projects-title">Du code aux<br/>solutions concrètes<span className="accent-text">.</span></h2>
      <div className="section-heading-aside"><p>Des besoins réels. Des approches réfléchies.<br/>Une nouvelle occasion de construire et d’apprendre.</p><span className="mono small-index"><span className="small-blue-dot"/>{projectCount} PROJETS À DÉCOUVRIR<ArrowRight size={14}/></span></div>
    </div>
    <div className="project-toolbar">
      <div className="project-filters" role="group" aria-label="Filtrer les projets par domaine">
        {filters.map((f) => <button key={f.id} className={`filter-button ${filter === f.id ? 'selected' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}{f.id === 'all' && <span>{projectCount}</span>}</button>)}
      </div>
      <span className="project-view-label mono">SELECTED WORK / 01—{projectCount}</span>
    </div>
    <p className="sr-only" aria-live="polite">{visible.length} projet{visible.length > 1 ? 's' : ''} affiché{visible.length > 1 ? 's' : ''}.</p>
    {showFeatured
      ? <div className="projects-layout" key="featured"><ProjectCard project={first} featured/><div className="projects-grid projects-grid-three">{rest.map((p) => <ProjectCard key={p.id} project={p}/>)}</div></div>
      : <div className={`projects-grid ${visible.length === 1 ? 'projects-grid-single' : ''}`} key={filter}>{visible.map((p) => <ProjectCard key={p.id} project={p} featured={visible.length === 1}/>)}</div>}
    <div className="projects-note"><span className="note-symbol">↳</span> Du développement Backend à la cybersécurité : un même fil conducteur, comprendre pour mieux construire.</div>
  </section>;
}
