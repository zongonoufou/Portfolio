import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowUpRight, Github, Linkedin, X } from 'lucide-react';
import { safeUrl, site } from '../data/config';

export function Logo({ compact = false }: { compact?: boolean }) {
  return <span className="brand-lockup">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M10 25V11h3l10 14V11h3v14h-3L13 12v13Z" fill="currentColor"/><circle cx="28" cy="27" r="1.6" fill="currentColor"/></svg></span>
    {!compact && <span className="brand-name">{site.name}<span>SOFTWARE ENGINEER</span></span>}
  </span>;
}

export function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return <div className="section-label"><span className="label-line"/><span>{number}</span><span className="label-slash">/</span>{children}</div>;
}

export function ProfessionalLinks({ detailed = false }: { detailed?: boolean }) {
  const links = [
    { name: 'GitHub', icon: Github, url: site.github },
    { name: 'LinkedIn', icon: Linkedin, url: site.linkedin }
  ];
  return <div className={`professional-links ${detailed ? 'detailed' : ''}`}>
    {links.map(({ name, icon: Icon, url }) => safeUrl(url)
      ? <a key={name} href={safeUrl(url)} target="_blank" rel="noreferrer noopener" className="social-link"><Icon size={15} strokeWidth={1.6}/><span>{name}</span><ArrowUpRight size={12}/><span className="sr-only"> (nouvel onglet)</span></a>
      : <span key={name} className="social-link social-pending" title={`${name} : lien à renseigner dans la configuration`}><Icon size={15} strokeWidth={1.6}/><span>{name}</span>{detailed ? <span className="pending-text">À renseigner</span> : <span className="pending-dot" role="img" aria-label="Lien à renseigner"/>}</span>
    )}
  </div>;
}

export function Modal({ title, children, onClose, className = '' }: { title: string; children: ReactNode; onClose: () => void; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el?.showModal();
    return () => {
      el?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return <dialog ref={dialog} className={`modal ${className}`} aria-labelledby="modal-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="modal-head"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Fermer la fenêtre"><X size={20}/></button></div>
    <div className="modal-body">{children}</div>
  </dialog>;
}
