import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { Logo } from './ui';

const navItems = [
  { id: 'projets', label: 'Projets' },
  { id: 'apropos', label: 'À propos' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'cyberlab', label: 'Cyber Lab', lab: true },
  { id: 'appels', label: 'Collaborer' },
];

export function Header({ navigate, isProject }: { navigate: (id: string) => void; isProject: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('accueil');
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'dark');
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isProject) { setActive('projets'); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });
    const timer = setTimeout(() => {
      document.querySelectorAll('main section[id]').forEach((el) => observer.observe(el));
    }, 80);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [isProject]);

  useEffect(() => {
    if (!menuOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLink.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
      if (e.key === 'Tab') {
        const items = [menuButton.current, ...Array.from(menuRef.current?.querySelectorAll<HTMLAnchorElement>('a') || [])].filter(Boolean) as HTMLElement[];
        const index = items.indexOf(document.activeElement as HTMLElement);
        if (!e.shiftKey && index === items.length - 1) { e.preventDefault(); items[0]?.focus(); }
        if (e.shiftKey && index === 0) { e.preventDefault(); items[items.length - 1]?.focus(); }
      }
    };
    const handleResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleResize);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleResize);
    };
  }, [menuOpen]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressRef.current?.style.setProperty('--progress', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
        headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 8);
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [isProject]);

  function go(id: string) { setMenuOpen(false); navigate(id); }
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b0f17' : '#f5f7fa');
    try { localStorage.setItem('nz-theme', next); } catch { /* preference is optional */ }
  }

  return <header className="site-header" ref={headerRef}>
    <span className="scroll-progress" ref={progressRef} aria-hidden="true"/>
    <div className="container header-inner">
      <a href="#accueil" className="brand" onClick={(e) => { e.preventDefault(); go('accueil'); }} aria-label="ZONGO Noufou — accueil"><Logo/></a>
      <nav className="desktop-nav" aria-label="Navigation principale">
        {navItems.map((item) => <a key={item.id} href={`#${item.id}`} className={active === item.id ? 'active' : ''} onClick={(e) => { e.preventDefault(); go(item.id); }}>{item.label}{item.lab && <span className="nav-dot"/>}</a>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Activer le thème ${theme === 'dark' ? 'clair' : 'sombre'}`} title={`Thème ${theme === 'dark' ? 'clair' : 'sombre'}`}>{theme === 'dark' ? <Sun size={18} strokeWidth={1.5}/> : <Moon size={18} strokeWidth={1.5}/>}</button>
        <a className="button button-header" href="#contact" onClick={(e) => { e.preventDefault(); go('contact'); }}>{/* Libellé court sur écrans intermédiaires */}<span className="cta-long">Discutons ensemble</span><span className="cta-short">Contact</span><ArrowUpRight size={15}/></a>
        <button ref={menuButton} className="icon-button mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation">{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
      </div>
    </div>
    {menuOpen && <nav ref={menuRef} className="mobile-navigation" id="mobile-navigation" aria-label="Navigation mobile">
      <span className="mobile-menu-label">EXPLORER LE PORTFOLIO</span>
      {[...navItems, { id: 'contact', label: 'Contact' }].map((item, index) => <a ref={index === 0 ? firstLink : undefined} key={item.id} href={`#${item.id}`} onClick={(e) => { e.preventDefault(); go(item.id); }}><span>0{index + 1}</span>{item.label}<ArrowUpRight size={22}/></a>)}
      <p>Du code aux infrastructures.<br/>Avec la sécurité comme fil conducteur.</p>
      <span className="mono mobile-menu-location">OUAGADOUGOU, BURKINA FASO · UTC+0</span>
    </nav>}
  </header>;
}
