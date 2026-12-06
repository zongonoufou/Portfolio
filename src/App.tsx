import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Journey } from './components/Journey';
import { CyberLab } from './components/CyberLab';
import { Contact } from './components/Contact';
import type { ContactPrefill } from './components/Contact';
import { Calls } from './components/Calls';
import { Footer } from './components/Footer';
import { ProjectDetail } from './components/ProjectDetail';
import { projects } from './data/projects';
import { useReveal } from './hooks/useReveal';
import { useSpotlight } from './hooks/useSpotlight';

const getProjectSlug = () => window.location.hash.match(/^#\/projets\/([a-z0-9-]+)$/)?.[1] || null;
const defaultTitle = 'ZONGO Noufou — Software Engineer & Backend Developer';

function scrollToSection(id: string, behavior: ScrollBehavior) {
  const element = document.getElementById(id);
  if (!element) return;
  const heading = element.querySelector<HTMLElement>('h1, h2');
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  element.scrollIntoView({ behavior, block: 'start' });
}

export default function App() {
  const [slug, setSlug] = useState(getProjectSlug);
  const [prefill, setPrefill] = useState<ContactPrefill | null>(null);
  const project = projects.find((p) => p.id === slug);
  useReveal();
  useSpotlight();

  useEffect(() => {
    function onHashChange(event: HashChangeEvent) {
      const newSlug = getProjectSlug();
      setSlug(newSlug);
      if (newSlug) window.scrollTo({ top: 0, behavior: 'instant' });
      else requestAnimationFrame(() => requestAnimationFrame(() => {
        const id = window.location.hash.slice(1) || (event.oldURL.includes('#/projets/') ? 'projets' : 'accueil');
        scrollToSection(id, 'instant');
      }));
    }
    window.addEventListener('hashchange', onHashChange);
    if (window.location.hash && !getProjectSlug()) {
      requestAnimationFrame(() => scrollToSection(window.location.hash.slice(1), 'instant'));
    }
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = project ? `${project.title} — ZONGO Noufou` : defaultTitle;
    if (project) document.querySelector<HTMLElement>('.detail-header h1')?.focus({ preventScroll: true });
  }, [project]);

  const navigate = useCallback((id: string) => {
    if (getProjectSlug()) { window.location.hash = id; return; }
    const element = document.getElementById(id);
    if (element) {
      history.replaceState(null, '', `#${id}`);
      scrollToSection(id, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    }
  }, []);

  const contactWith = useCallback((subject: string, message: string) => {
    setPrefill({ subject, message, nonce: Date.now() });
    navigate('contact');
    setTimeout(() => document.getElementById('contact-name')?.focus({ preventScroll: true }), 700);
  }, [navigate]);
  function contactAboutProject(title: string) { contactWith('Discuter d’un projet', `Bonjour Noufou,\n\nJe souhaiterais échanger au sujet de ${title}.\n\n`); }

  return <>
    <Header navigate={navigate} isProject={Boolean(project)}/>
    {project ? <ProjectDetail project={project} navigate={navigate} onContact={contactAboutProject}/> : <main id="contenu">
      <Hero navigate={navigate}/>
      <Projects/>
      <About navigate={navigate}/>
      <Skills/>
      <Journey/>
      <CyberLab/>
      <Calls onApply={contactWith}/>
      <Contact prefill={prefill}/>
    </main>}
    <Footer navigate={navigate}/>
  </>;
}
