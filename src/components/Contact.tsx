import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowUpRight, Check, Copy, Download, Loader2, Mail, MapPin, Send, ShieldCheck } from 'lucide-react';
import { contactEndpoint, site } from '../data/config';
import { Modal, ProfessionalLinks, SectionLabel } from './ui';

interface FormData { name: string; email: string; subject: string; message: string }
const emptyForm: FormData = { name: '', email: '', subject: '', message: '' };
const subjects = ['Une opportunité professionnelle', 'Discuter d’un projet', 'Participer à un projet', 'Une collaboration', 'Formation ou recherche', 'Autre sujet'];
export interface ContactPrefill { subject: string; message: string; nonce: number }

export function Contact({ prefill }: { prefill: ContactPrefill | null }) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [prepared, setPrepared] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const honeypot = useRef<HTMLInputElement>(null);
  const endpoint = contactEndpoint();
  const previewText = useRef<HTMLTextAreaElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (prefill) { setForm((old) => ({ ...old, subject: subjects.includes(prefill.subject) ? prefill.subject : old.subject, message: prefill.message })); setSendState('idle'); }
  }, [prefill]);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  const subject = `${form.subject || 'Prise de contact'} — ${form.name}`;
  const body = `${form.message.trim()}\n\n—\n${form.name.trim()}\n${form.email.trim()}`;
  const completeMessage = `Objet : ${subject}\n\n${body}`;
  const emailConfigured = Boolean(site.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email));
  const mailto = emailConfigured ? `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : undefined;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    for (const [field, minimum, message] of [
      ['name', 2, 'Veuillez indiquer un nom d’au moins 2 caractères.'],
      ['message', 20, 'Veuillez écrire un message d’au moins 20 caractères utiles.']
    ] as const) {
      if (form[field].trim().length < minimum) {
        const input = e.currentTarget.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement;
        input.setCustomValidity(message); input.reportValidity(); return;
      }
    }
    setCopied(false); setDownloaded(false); setCopyError(false);
    if (endpoint) void send(); else setPrepared(true);
  }
  async function send() {
    if (!endpoint || sendState === 'sending') return;
    if (honeypot.current?.value) { setSendState('sent'); return; }
    setSendState('sending');
    try {
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...endpoint.extra, name: form.name.trim(), email: form.email.trim(), subject, message: form.message.trim(), _subject: subject })
      });
      if (!response.ok) throw new Error(String(response.status));
      setSendState('sent'); setForm(emptyForm);
    } catch {
      setSendState('error');
    }
  }
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(completeMessage);
      setCopied(true); setCopyError(false);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopyError(true); previewText.current?.focus(); previewText.current?.select();
    }
  }
  function downloadDraft() {
    const sanitize = (v: string) => v.replace(/[\r\n]/g, ' ');
    const encodedSubject = btoa(String.fromCharCode(...new TextEncoder().encode(subject)));
    const draft = `To: ${emailConfigured ? sanitize(site.email!) : ''}\r\nFrom: ${sanitize(form.email)}\r\nSubject: =?UTF-8?B?${encodedSubject}?=\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nX-Unsent: 1\r\n\r\n${body.replace(/\n/g, '\r\n')}`;
    const url = URL.createObjectURL(new Blob([draft], { type: 'message/rfc822;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'message-pour-noufou-zongo.eml'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setDownloaded(true);
  }
  function update(field: keyof FormData, value: string) {
    const input = document.getElementById(`contact-${field}`) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    input?.setCustomValidity('');
    if (sendState === 'sent' || sendState === 'error') setSendState('idle');
    setForm((old) => ({ ...old, [field]: value }));
  }

  return <section className="section contact-section container" id="contact" aria-labelledby="contact-title">
    <SectionLabel number="07">LET’S CONNECT</SectionLabel>
    <div className="contact-panel">
      <div className="contact-copy"><span className="contact-kicker mono"><span/>UNE CONVERSATION PEUT TOUT DÉCLENCHER</span><h2 id="contact-title">Une idée ?<br/>Un défi ?<br/><span className="accent-text">Parlons-en.</span><ArrowUpRight className="contact-heading-arrow" size={55} strokeWidth={1}/></h2><p>Un projet à construire, une équipe à rejoindre ou une opportunité d’apprentissage ? Je serais ravi d’échanger avec vous.</p>
        <div className="contact-details"><div><MapPin size={17} strokeWidth={1.5}/><span><small>LOCALISATION</small>{site.location}</span></div><div><Mail size={17} strokeWidth={1.5}/><span><small>E-MAIL PROFESSIONNEL</small>{emailConfigured ? <a href={`mailto:${site.email}`}>{site.email}<ArrowUpRight size={12}/></a> : <span className="contact-unconfigured">Adresse à renseigner</span>}</span></div></div>
        <ProfessionalLinks detailed/>
      </div>
      <form className="contact-form" onSubmit={submit}>
        <div className="form-topline"><span className="mono">PRENONS CONTACT</span><span className="form-required">* Champs requis</span></div>
        <div className="form-row"><div className="form-field"><label htmlFor="contact-name">Votre nom <span>*</span></label><input id="contact-name" name="name" autoComplete="name" placeholder="Comment vous appelez-vous ?" value={form.name} onChange={(e) => update('name', e.target.value)} required minLength={2} maxLength={100}/></div><div className="form-field"><label htmlFor="contact-email">Votre e-mail <span>*</span></label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="vous@entreprise.com" value={form.email} onChange={(e) => update('email', e.target.value)} required maxLength={200}/></div></div>
        <div className="form-field"><label htmlFor="contact-subject">L’objet de votre message <span>*</span></label><div className="select-wrap"><select id="contact-subject" name="subject" value={form.subject} onChange={(e) => update('subject', e.target.value)} required><option value="" disabled>Sélectionnez un sujet</option>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></div></div>
        <div className="form-field"><label htmlFor="contact-message">Votre message <span>*</span></label><textarea id="contact-message" name="message" rows={4} minLength={20} maxLength={5000} placeholder="Parlez-moi de votre idée, de votre équipe ou de votre projet…" value={form.message} onChange={(e) => update('message', e.target.value)} required/><div className="message-count" aria-hidden="true">{form.message.length} / 5 000</div></div>
        <div className="hp-field" aria-hidden="true"><label htmlFor="contact-company">Ne pas remplir</label><input id="contact-company" ref={honeypot} name="_gotcha" tabIndex={-1} autoComplete="off"/></div>
        {endpoint
          ? <button type="submit" className="button button-primary contact-submit" disabled={sendState === 'sending'} aria-busy={sendState === 'sending'}>{sendState === 'sending' ? <>Envoi en cours<Loader2 size={17} className="spin"/></> : <>Envoyer le message<Send size={16}/></>}</button>
          : <button type="submit" className="button button-primary contact-submit">Préparer mon message<ArrowUpRight size={17}/></button>}
        <div role="status" aria-live="polite">{sendState === 'sent' && <p className="send-feedback send-success"><Check size={15}/><span><strong>Message envoyé.</strong> Merci, je vous répondrai dès que possible.</span></p>}
          {sendState === 'error' && <p className="send-feedback send-error"><AlertCircle size={15}/><span><strong>L’envoi a échoué.</strong> Vérifiez votre connexion ou <button type="button" className="inline-button" onClick={() => setPrepared(true)}>préparez un brouillon à la place</button>.</span></p>}</div>
        <p className="contact-privacy"><ShieldCheck size={13}/>{endpoint ? <span>Votre message est transmis de façon sécurisée (HTTPS).<br/>Aucun cookie publicitaire, aucun suivi.</span> : <span>Votre message reste dans votre navigateur.<br/>Aucun envoi automatique, aucun suivi.</span>}</p>
      </form>
    </div>
    {prepared && <Modal title="Votre message est prêt." onClose={() => setPrepared(false)} className="message-modal">
      <span className="message-prepared-label mono"><Check size={13}/>BROUILLON PRÉPARÉ · NON ENVOYÉ</span>
      <p>{emailConfigured ? 'Ouvrez votre messagerie pour vérifier et envoyer ce message. Vous pouvez aussi conserver un brouillon.' : 'L’adresse de Noufou n’est pas encore renseignée. Vous pouvez copier ce message ou télécharger un brouillon à conserver. Aucun message n’a été envoyé.'}</p>
      <label className="sr-only" htmlFor="message-preview">Message préparé</label><textarea id="message-preview" ref={previewText} className="message-preview" readOnly value={completeMessage} rows={8}/>
      <div className="message-modal-actions">{mailto && <a className="button button-primary" href={mailto}><Mail size={15}/>Ouvrir ma messagerie<ArrowUpRight size={15}/></a>}<button className={`button ${mailto ? 'button-outline' : 'button-primary'}`} onClick={copyMessage}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Message copié' : 'Copier le message'}</button><button className="button button-outline" onClick={downloadDraft}><Download size={15}/>{downloaded ? 'Télécharger à nouveau' : 'Brouillon .eml'}</button></div>
      <p className="message-feedback" role="status">{copyError ? 'La copie automatique est indisponible. Le texte est sélectionné : utilisez Ctrl/Cmd + C.' : copied ? 'Le message a été copié dans votre presse-papiers.' : downloaded ? 'Brouillon téléchargé. Ouvrez-le dans votre messagerie et vérifiez le destinataire avant l’envoi.' : 'Vous gardez le contrôle : relisez votre message avant tout envoi.'}</p>
    </Modal>}
  </section>;
}
