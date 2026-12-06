import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Heart } from 'lucide-react';
import { contactEndpoint, site } from '../data/config';
import { Logo, Modal } from './ui';

export function Footer({ navigate }: { navigate: (id: string) => void }) {
  const [privacy, setPrivacy] = useState(false);
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(new Intl.DateTimeFormat('fr-FR', { timeZone: site.timezone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()));
    update(); const timer = setInterval(update, 30000); return () => clearInterval(timer);
  }, []);
  return <footer className="site-footer"><div className="container">
    <div className="footer-top"><a href="#accueil" className="brand" onClick={(e) => { e.preventDefault(); navigate('accueil'); }} aria-label="Revenir à l’accueil"><Logo/></a><p>Du code aux infrastructures.<br/><span>Avec la sécurité comme fil conducteur.</span></p><a href="#accueil" className="back-to-top" onClick={(e) => { e.preventDefault(); navigate('accueil'); }}>Retour en haut<span><ArrowUp size={17}/></span></a></div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} {site.name}</span><span className="footer-time"><span/>Ouagadougou, BF <i>/</i> <time>{time}</time> GMT</span><div><button onClick={() => setPrivacy(true)}>Confidentialité<ArrowUpRight size={11}/></button><span className="footer-crafted">Conçu avec intention<Heart size={10}/></span></div></div>
  </div>{privacy && <Modal title="Votre confidentialité compte." onClose={() => setPrivacy(false)}><div className="privacy-content"><h3>Un portfolio, pas un outil de suivi.</h3><p>Ce site ne dépose aucun cookie publicitaire et ne contient aucun outil d’analyse d’audience. Le seul élément conservé localement est votre préférence de thème, dans le stockage de votre navigateur.</p><h3>Vos messages restent sous votre contrôle.</h3>{contactEndpoint() ? <p>Le formulaire transmet votre nom, votre e-mail et votre message via un service de formulaires sécurisé (HTTPS), uniquement pour vous répondre. Aucune donnée n’est utilisée à d’autres fins.</p> : <p>Le formulaire prépare un message dans votre navigateur. Il n’envoie rien à un serveur. Vous pouvez le copier, télécharger un brouillon .eml, ou ouvrir votre messagerie lorsque l’adresse de contact est configurée. Fermer ou recharger la page efface les champs du formulaire.</p>}<h3>Ressources externes</h3><p>Les polices et les illustrations sont hébergées avec ce site : aucune ressource distante n’est nécessaire à l’affichage. Les liens professionnels configurés s’ouvrent sur leurs sites respectifs, qui appliquent leurs propres règles de confidentialité.</p></div></Modal>}</footer>;
}
