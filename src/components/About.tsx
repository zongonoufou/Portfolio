import { ArrowUpRight, Braces, Camera, MapPin, ShieldCheck } from 'lucide-react';
import { site } from '../data/config';
import { SectionLabel } from './ui';

export function About({ navigate }: { navigate: (id: string) => void }) {
  return <section className="section about-section" id="apropos" aria-labelledby="about-title">
    <div className="container about-layout">
      <div className="profile-card" data-reveal>
        <div className={`portrait-frame ${site.portrait ? 'has-portrait' : ''}`}>
          {site.portrait ? <img src={site.portrait} alt={site.portraitAlt} loading="lazy" width="600" height="680"/> : <>
            <span className="portrait-label mono">L’HUMAIN DERRIÈRE LE CODE</span>
            <div className="portrait-orbit orbit-one"/><div className="portrait-orbit orbit-two"/>
            <span className="portrait-monogram" aria-hidden="true">NZ<span>.</span></span>
            <span className="portrait-coordinate mono">12°22′ N<br/>01°31′ W</span>
            <span className="portrait-placeholder"><Camera size={13} strokeWidth={1.5}/>Emplacement photo personnalisable</span>
          </>}
          <span className="portrait-corner corner-tl"/><span className="portrait-corner corner-br"/>
        </div>
        <div className="profile-card-info"><span><strong>{site.name}</strong><span>Software Engineer</span></span><ArrowUpRight size={22} strokeWidth={1.4}/></div>
        <span className="profile-location"><MapPin size={12}/>{site.location}</span>
      </div>
      <div className="about-copy" data-reveal>
        <SectionLabel number="02">À PROPOS</SectionLabel>
        <h2 id="about-title">L’ingénierie comme socle.<br/>La curiosité comme moteur<span className="accent-text">.</span></h2>
        <p>Titulaire d’une <strong>Licence en Génie Informatique</strong> à l’Université Aube Nouvelle de Ouagadougou, je m’intéresse à ce qui fait fonctionner les systèmes : le code, les données et les infrastructures qui les relient.</p>
        <p>Mon point d’ancrage est le <strong>développement Backend</strong>. J’aime concevoir des API, structurer des architectures et transformer un besoin en solution utile. J’élargis progressivement ce socle aux réseaux et à la cybersécurité défensive.</p>
        <div className="about-principles">
          <div><span className="principle-icon"><Braces size={20} strokeWidth={1.4}/></span><span><strong>Construire avec intention</strong><small>Des solutions claires, utiles et maintenables.</small></span></div>
          <div><span className="principle-icon"><ShieldCheck size={20} strokeWidth={1.4}/></span><span><strong>Apprendre pour sécuriser</strong><small>Une progression pratique, rigoureuse et honnête.</small></span></div>
        </div>
        <p className="about-vision">Mon cap : devenir ingénieur cybersécurité, sans perdre la culture du développement et du terrain.</p>
        <a href="#parcours" className="text-link" onClick={(e) => { e.preventDefault(); navigate('parcours'); }}>Découvrir mon parcours<ArrowUpRight size={16}/></a>
      </div>
    </div>
  </section>;
}
