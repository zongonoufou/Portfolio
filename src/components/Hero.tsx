import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Braces, Download, MapPin, Network, ShieldCheck } from 'lucide-react';
import { site } from '../data/config';
import { ProfessionalLinks } from './ui';

/** The three messages the portfolio must convey, in the order of the career narrative. */
const pillars = [
  { icon: Braces, verb: 'BUILD', title: 'Concevoir des solutions logicielles', text: 'API, architectures Backend et applications Web, de l’analyse du besoin au code.', stack: 'Python · FastAPI · Django · Spring Boot · React' },
  { icon: Network, verb: 'CONNECT', title: 'Administrer systèmes et réseaux', text: 'Une pratique concrète de l’administration Windows, du réseau et de Linux.', stack: 'Windows Server · GPO · VLAN · DHCP · DNS · Linux' },
  { icon: ShieldCheck, verb: 'SECURE', title: 'Construire une expertise en sécurité', text: 'Une progression méthodique en cybersécurité défensive et en audit.', stack: 'Wazuh · Wireshark · Nmap · Burp Suite · OWASP', learning: true }
];

function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
        const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
        el.style.setProperty('--tilt-x', x.toFixed(3));
        el.style.setProperty('--tilt-y', y.toFixed(3));
      });
    };
    const reset = () => { el.style.setProperty('--tilt-x', '0'); el.style.setProperty('--tilt-y', '0'); };
    const zone = el.closest('.hero') ?? el;
    zone.addEventListener('pointermove', onMove as EventListener);
    zone.addEventListener('pointerleave', reset);
    return () => { cancelAnimationFrame(frame); zone.removeEventListener('pointermove', onMove as EventListener); zone.removeEventListener('pointerleave', reset); };
  }, []);
  return ref;
}

export function Hero({ navigate }: { navigate: (id: string) => void }) {
  const visual = useTilt<HTMLElement>();
  return <>
    <section className="hero container hero-intro" id="accueil" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="hero-eyebrow intro-item" style={{ '--d': 0 } as CSSProperties}><span className="eyebrow-symbol" aria-hidden="true">✳</span>{site.name.toLocaleUpperCase('fr-FR')}<span className="eyebrow-separator"/>SOFTWARE ENGINEER</div>
        <h1 id="hero-title" lang="en">
          <span className="intro-line" style={{ '--d': 1 } as CSSProperties}>Building Secure</span>{' '}
          <span className="intro-line" style={{ '--d': 2 } as CSSProperties}>Systems. Engineering</span>{' '}
          <span className="intro-line accent-text hero-accent" style={{ '--d': 3 } as CSSProperties}>Digital Solutions.</span>
        </h1>
        <p className="hero-description intro-item" style={{ '--d': 4 } as CSSProperties} lang="en">Software Engineer passionate about Backend Engineering,<br className="desktop-break"/> Network Infrastructure and Cybersecurity.</p>
        <p className="hero-role intro-item" style={{ '--d': 4.5 } as CSSProperties}><span>Backend Developer</span><i aria-hidden="true">/</i><span>Systèmes & réseaux</span><i aria-hidden="true">/</i><span>Cybersécurité défensive</span></p>
        <div className="hero-buttons intro-item" style={{ '--d': 5 } as CSSProperties}>
          <a className="button button-primary button-shine" href="#projets" onClick={(e) => { e.preventDefault(); navigate('projets'); }}>View My Projects<ArrowRight size={17}/></a>
          <a className="button button-outline" href={site.cvUrl} download="CV_Noufou_Zongo.pdf"><Download size={16}/>Download CV</a>
          <a className="button button-text" href="#contact" onClick={(e) => { e.preventDefault(); navigate('contact'); }}>Contact Me<ArrowUpRight size={15}/></a>
        </div>
        <div className="hero-meta intro-item" style={{ '--d': 6 } as CSSProperties}><span className="hero-location"><MapPin size={13}/>Ouagadougou, BF</span><span className="meta-divider"/><ProfessionalLinks/></div>
      </div>
      <figure ref={visual} className="hero-visual intro-visual" aria-label="Illustration d’une architecture logicielle en couches">
        <div className="hero-visual-glow"/>
        <div className="hero-visual-inner">
          <img src="/images/hero-system.svg" width="640" height="570" alt="Une architecture isométrique reliant développement Backend, infrastructure et sécurité. Un extrait de code rappelle une démarche d’apprentissage continu." fetchPriority="high"/>
          <span className="hero-scanline" aria-hidden="true"/>
        </div>
        <figcaption><span className="visual-caption-marker"/>SOFTWARE. SYSTEMS. SECURITY.<span className="visual-caption-line"/></figcaption>
      </figure>
      <a className="hero-scroll" href="#projets" onClick={(e) => { e.preventDefault(); navigate('projets'); }} aria-label="Découvrir les projets"><span className="scroll-mouse" aria-hidden="true"><span/></span><span>SCROLL TO EXPLORE</span><ArrowDown size={12}/></a>
    </section>
    <div className="container">
      <section className="pillars" aria-label="Trois axes de compétences">
        {pillars.map(({ icon: Icon, ...p }, i) => <article className="pillar spotlight" key={p.verb} data-reveal style={{ '--i': i } as CSSProperties}>
          <div className="pillar-top"><span className="pillar-icon"><Icon size={19} strokeWidth={1.5}/></span><span className="pillar-verb mono">0{i + 1} — {p.verb}</span>{p.learning && <span className="pillar-learning mono"><span/>EN PROGRESSION</span>}</div>
          <h2 className="pillar-title">{p.title}</h2>
          <p>{p.text}</p>
          <span className="pillar-stack mono">{p.stack}</span>
        </article>)}
      </section>
    </div>
  </>;
}
