import { Blocks, Braces, Database, Network, ShieldCheck, Terminal } from 'lucide-react';
import { SectionLabel } from './ui';

const skills = [
  { icon: Braces, number: '01', title: 'Backend Development', caption: 'De la logique métier aux API.', items: ['Python', 'FastAPI', 'Django', 'Django REST Framework', 'Java', 'Spring Boot', 'API REST'], featured: ['Python', 'FastAPI'] },
  { icon: Blocks, number: '02', title: 'Frontend Development', caption: 'Des interfaces au service des usages.', items: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS'], featured: ['React', 'TypeScript'] },
  { icon: Database, number: '03', title: 'Databases', caption: 'Structurer, interroger et connecter.', items: ['PostgreSQL', 'MySQL', 'Redis', 'Supabase Vector'], featured: ['PostgreSQL'] },
  { icon: Network, number: '04', title: 'Networking & Infrastructure', caption: 'Comprendre les systèmes et leurs échanges.', items: ['Windows Server 2022', 'Administration Windows', 'Utilisateurs & GPO', 'VLAN', 'DHCP', 'DNS', 'Routage & commutation'], featured: ['Windows Server 2022'] },
  { icon: ShieldCheck, number: '05', title: 'Cybersecurity', caption: 'Une pratique défensive en progression.', items: ['Kali Linux', 'Burp Suite', 'Wazuh', 'SIEM', 'Analyse des journaux', 'Wireshark', 'Nmap', 'OWASP Top 10', 'Audit & sécurité réseau', 'Scripts Python'], featured: ['Wazuh', 'Wireshark'], status: 'EN PROGRESSION' },
  { icon: Terminal, number: '06', title: 'DevOps & Tools', caption: 'Versionner, déployer et automatiser.', items: ['Git', 'GitHub', 'Docker', 'Docker Compose', 'Linux', 'CI/CD'], featured: ['Git', 'Docker'], status: 'CI/CD · EN APPROFONDISSEMENT' }
];

export function Skills() {
  return <section className="section skills-section container" id="expertise" aria-labelledby="skills-title">
    <SectionLabel number="03">EXPERTISE TECHNIQUE</SectionLabel>
    <div className="section-heading-row">
      <h2 id="skills-title">Un socle solide.<br/>Une vision transversale<span className="accent-text">.</span></h2>
      <div className="section-heading-aside"><p>Le bon outil, pour le bon problème.<br/>Des compétences qui se complètent, du code à l’infrastructure.</p><span className="skills-legend"><span/>PRATIQUE, PROJETS & APPRENTISSAGE</span></div>
    </div>
    <div className="skills-grid">{skills.map(({ icon: Icon, ...skill }) => <article className="skill-card spotlight" key={skill.title} data-reveal>
      <div className="skill-card-top"><span className="skill-icon"><Icon size={23} strokeWidth={1.5}/></span><span className="mono skill-number">/{skill.number}</span></div>
      <h3>{skill.title}</h3><p>{skill.caption}</p>
      <div className="skill-tags">{skill.items.map((item) => <span key={item} className={`${skill.featured.includes(item) ? 'skill-highlight' : ''} ${item === 'CI/CD' ? 'skill-learning' : ''}`}>{item}{item === 'CI/CD' && <span className="learning-mark" role="img" aria-label="en cours d’approfondissement"/>}</span>)}</div>
      {skill.status && <div className="skill-status mono"><span/>{skill.status}</div>}
    </article>)}</div>
  </section>;
}
