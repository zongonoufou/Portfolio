import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarClock, Clock3, Globe2, Lightbulb, Plus, Users } from 'lucide-react';
import { isCallOpen, site } from '../data/config';
import type { ParticipationCall } from '../data/config';
import { projects } from '../data/projects';
import { SectionLabel } from './ui';

type Apply = (subject: string, message: string) => void;

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
};

function CallCard({ call, onApply }: { call: ParticipationCall; onApply: Apply }) {
  const open = isCallOpen(call);
  const [role, setRole] = useState<string | null>(null);
  const project = call.projectId ? projects.find((p) => p.id === call.projectId) : undefined;
  const titleId = `call-${call.id}-title`;

  function apply() {
    const target = role ?? (call.roles.length === 1 ? call.roles[0] : null);
    onApply('Participer à un projet', `Bonjour Noufou,\n\nJe souhaite participer au projet « ${call.title} »${target ? ` en tant que ${target}` : ''}.\n\nQui je suis : \nCe que je peux apporter : \nDisponibilité : \nLien (GitHub, LinkedIn ou portfolio) : \n\n`);
  }

  return <article className={`call-card spotlight ${open ? '' : 'is-closed'}`} aria-labelledby={titleId} data-reveal>
    <div className="call-card-top">
      <span className={`call-status mono ${open ? 'open' : ''}`}><span/>{open ? 'OUVERT' : 'CLÔTURÉ'}</span>
      {call.deadline && <span className="call-deadline"><CalendarClock size={13}/>{open ? 'Jusqu’au' : 'Clôturé le'} {formatDate(call.deadline)}</span>}
    </div>
    <h3 id={titleId}>{call.title}</h3>
    {project && <a className="call-project" href={`#/projets/${project.id}`}>Projet lié : {project.title}<ArrowUpRight size={13}/></a>}
    <p className="call-summary">{call.summary}</p>
    {call.description && <details className="call-details"><summary>En savoir plus<Plus size={14}/></summary><p>{call.description}</p></details>}
    {call.roles.length > 0 && <div className="call-block">
      <span className="call-block-label mono">PROFILS RECHERCHÉS{open && call.roles.length > 1 && <i> · choisissez-en un</i>}</span>
      <div className="call-roles">{call.roles.map((r) => open && call.roles.length > 1
        ? <button type="button" key={r} className={`call-role ${role === r ? 'selected' : ''}`} aria-pressed={role === r} onClick={() => setRole(role === r ? null : r)}>{r}</button>
        : <span key={r} className="call-role static">{r}</span>)}</div>
    </div>}
    {call.skills.length > 0 && <div className="call-block"><span className="call-block-label mono">COMPÉTENCES UTILES</span><div className="tag-list">{call.skills.map((s) => <span key={s} className="tag">{s}</span>)}</div></div>}
    <div className="call-footer">
      <div className="call-meta">{call.commitment && <span><Clock3 size={13}/>{call.commitment}</span>}{call.location && <span><Globe2 size={13}/>{call.location}</span>}</div>
      {open
        ? <button type="button" className="button button-primary call-apply" onClick={apply}>{role ? `Participer comme ${role}` : 'Je souhaite participer'}<ArrowRight size={16}/></button>
        : <span className="call-closed-note mono">APPEL CLÔTURÉ</span>}
    </div>
  </article>;
}

export function Calls({ onApply }: { onApply: Apply }) {
  const visible = (site.calls ?? []).filter((c) => c.status !== 'draft');
  const openCalls = visible.filter((c) => isCallOpen(c));
  const closedCalls = visible.filter((c) => !isCallOpen(c));
  const propose = () => onApply('Discuter d’un projet', 'Bonjour Noufou,\n\nJe porte un projet et j’aimerais vous proposer d’y participer.\n\nLe projet : \nCe que je recherche : \nCalendrier envisagé : \n\n');

  return <section className="section calls-section container" id="appels" aria-labelledby="calls-title">
    <SectionLabel number="06">APPELS À PARTICIPATION</SectionLabel>
    <div className="section-heading-row">
      <h2 id="calls-title">Construisons<br/>ensemble<span className="accent-text">.</span></h2>
      <div className="section-heading-aside"><p>Des projets ouverts aux contributions : développement, design, réseaux ou sécurité. Rejoignez un projet ou proposez le vôtre.</p><span className="mono small-index"><span className="small-blue-dot"/>{String(openCalls.length).padStart(2, '0')} APPEL{openCalls.length > 1 ? 'S' : ''} OUVERT{openCalls.length > 1 ? 'S' : ''}</span></div>
    </div>
    <div className="calls-grid">
      {openCalls.map((c) => <CallCard key={c.id} call={c} onApply={onApply}/>)}
      {openCalls.length === 0 && <div className="calls-empty" data-reveal><Users size={26} strokeWidth={1.3}/><h3>Aucun appel ouvert pour le moment.</h3><p>Les prochains projets ouverts aux contributions seront publiés ici, avec les profils recherchés et le niveau d’engagement attendu.</p></div>}
      <article className="call-propose" data-reveal>
        <span className="call-propose-icon"><Lightbulb size={22} strokeWidth={1.4}/></span>
        <h3>Vous portez un projet ?</h3>
        <p>Une startup, une association, un projet de recherche ou un hackathon : présentez-le-moi. J’étudie chaque proposition avec attention.</p>
        <button type="button" className="button button-outline" onClick={propose}>Proposer un projet<ArrowUpRight size={15}/></button>
      </article>
    </div>
    {closedCalls.length > 0 && <div className="calls-archive"><span className="call-block-label mono">APPELS CLÔTURÉS</span><div className="calls-grid">{closedCalls.map((c) => <CallCard key={c.id} call={c} onApply={onApply}/>)}</div></div>}
  </section>;
}
