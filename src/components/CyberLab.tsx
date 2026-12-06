import { useState } from 'react';
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, CircleDot, FileText, LockKeyhole, Monitor, Network, Search, Server, ShieldCheck, Terminal } from 'lucide-react';
import { safeUrl, site } from '../data/config';
import { SectionLabel } from './ui';

const tabs = [
  { id: 'topology', label: 'Topologie', icon: Network },
  { id: 'network', label: 'Analyse réseau', icon: Search },
  { id: 'detection', label: 'Détection', icon: Activity }
] as const;
type LabTab = typeof tabs[number]['id'];

export function CyberLab() {
  const [tab, setTab] = useState<LabTab>('topology');
  return <section className="section lab-section" id="cyberlab" aria-labelledby="lab-title">
    <div className="container">
      <SectionLabel number="05">CYBERSECURITY LAB</SectionLabel>
      <div className="lab-layout">
        <div className="lab-copy" data-reveal><span className="lab-eyebrow mono"><span/>LEARNING IN PUBLIC</span><h2 id="lab-title">La curiosité est<br/>mon premier outil<span className="accent-text">.</span></h2><p>Un espace d’expérimentation pour relier systèmes, analyse réseau et défense. Je partage ici une progression, pas une expertise acquise.</p><div className="lab-learning-list">
          <div><Monitor size={19} strokeWidth={1.4}/><span><strong>Créer un terrain de pratique</strong><small>VirtualBox · Kali Linux · Ubuntu Server</small></span></div>
          <div><Network size={19} strokeWidth={1.4}/><span><strong>Comprendre les échanges</strong><small>Wireshark · Nmap · Analyse réseau</small></span></div>
          <div><ShieldCheck size={19} strokeWidth={1.4}/><span><strong>Observer pour mieux défendre</strong><small>Wazuh · SIEM · Analyse des journaux</small></span></div>
        </div><a href="#/projets/cyberlab" className="text-link">Entrer dans le laboratoire<ArrowUpRight size={17}/></a></div>
        <div className="lab-workspace" data-reveal>
          <div className="terminal-bar"><span className="window-dots"><i/><i/><i/></span><span className="mono">noufou@lab: ~</span><LockKeyhole size={12}/></div>
          <div className="lab-tabs" role="tablist" aria-label="Vues pédagogiques du laboratoire">{tabs.map(({ id, label, icon: Icon }, index) => <button key={id} id={`lab-tab-${id}`} role="tab" aria-selected={tab === id} aria-controls="lab-tabpanel" tabIndex={tab === id ? 0 : -1} className={tab === id ? 'active' : ''} onClick={() => setTab(id)} onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault(); const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
              setTab(tabs[next].id); document.getElementById(`lab-tab-${tabs[next].id}`)?.focus();
            }
            if (e.key === 'Home' || e.key === 'End') {
              e.preventDefault(); const next = e.key === 'Home' ? 0 : tabs.length - 1;
              setTab(tabs[next].id); document.getElementById(`lab-tab-${tabs[next].id}`)?.focus();
            }
          }}><Icon size={13}/>{label}</button>)}</div>
          <div className="lab-tab-content" id="lab-tabpanel" role="tabpanel" aria-labelledby={`lab-tab-${tab}`} tabIndex={0}>
            {tab === 'topology' && <div className="topology-content"><div className="topology-intro"><span className="mono">01 / ISOLER POUR EXPÉRIMENTER</span><strong>Un environnement. Plusieurs perspectives.</strong></div><div className="topology-boundary"><span className="topology-boundary-label mono"><LockKeyhole size={9}/>VIRTUALBOX · RÉSEAU ISOLÉ</span><div className="topology-nodes"><div className="topology-node"><Terminal size={22} strokeWidth={1.3}/><strong>Kali Linux</strong><small>Exploration</small></div><span className="topology-connector"><ArrowRight size={15}/></span><div className="topology-node"><Server size={22} strokeWidth={1.3}/><strong>Ubuntu</strong><small>Système</small></div><span className="topology-connector"><ArrowRight size={15}/></span><div className="topology-node"><ShieldCheck size={22} strokeWidth={1.3}/><strong>Wazuh</strong><small>Supervision</small></div></div></div><div className="topology-note"><CircleDot size={12}/>Schéma conceptuel du laboratoire, sans données de production.</div></div>}
            {tab === 'network' && <div className="terminal-code"><span className="terminal-comment"># 02 / COMPRENDRE LES FLUX</span><code><span className="terminal-prompt">$</span> nmap -sV &lt;adresse_du_lab&gt;</code><code><span className="terminal-prompt">$</span> wireshark</code><div className="terminal-objective"><Search size={18}/><span><strong>Objectif de pratique</strong>Identifier les services d’un hôte de test et lire les échanges réseau.</span></div><span className="terminal-comment"># Commandes illustratives · cible autorisée uniquement</span></div>}
            {tab === 'detection' && <div className="detection-content"><span className="terminal-comment"># 03 / OBSERVER POUR COMPRENDRE</span><div className="detection-flow"><span><FileText size={19}/>Journaux système</span><ArrowDown size={17}/><span><ShieldCheck size={19}/>Wazuh · SIEM</span><ArrowDown size={17}/><span><Activity size={19}/>Analyse & détection</span></div><p>Explorer la collecte des journaux et le rôle des règles de détection. Aucun résultat d’incident réel n’est présenté.</p></div>}
          </div>
          <div className="terminal-bottom mono"><span><span className="terminal-status-dot"/>LEARN BY DOING</span><span>ENVIRONNEMENT PÉDAGOGIQUE</span></div>
        </div>
      </div>
      <div className="lab-writeups"><div><FileText size={15}/><strong>Notes techniques & write-ups CTF</strong></div>{site.ctfWriteups.length ? <div className="writeup-list">{site.ctfWriteups.map((writeup) => <a key={writeup.title} href={safeUrl(writeup.url)} target="_blank" rel="noopener noreferrer">{writeup.title}<ArrowUpRight size={14}/></a>)}</div> : <p>Les comptes rendus seront publiés ici au fil des apprentissages.<span className="mono">DOCUMENTATION À VENIR</span></p>}</div>
    </div>
  </section>;
}
