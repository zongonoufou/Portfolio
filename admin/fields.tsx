import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Copy, FileUp, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { api } from './api';

export function Field({ label, hint, children, wide = false, error }: { label: string; hint?: ReactNode; children: (id: string) => ReactNode; wide?: boolean; error?: string | null }) {
  const id = useId();
  return <div className={`a-field ${wide ? 'wide' : ''} ${error ? 'has-error' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {children(id)}
    {error ? <small className="a-error">{error}</small> : hint && <small>{hint}</small>}
  </div>;
}

export function Text({ label, value, onChange, placeholder, hint, wide, type = 'text', error, onBlur }: { label: string; value: string | null | undefined; onChange: (v: string) => void; placeholder?: string; hint?: ReactNode; wide?: boolean; type?: string; error?: string | null; onBlur?: () => void }) {
  return <Field label={label} hint={hint} wide={wide} error={error}>{(id) => <input id={id} type={type} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} spellCheck={type === 'text'}/>}</Field>;
}

export function Area({ label, value, onChange, placeholder, hint, rows = 3 }: { label: string; value: string | null | undefined; onChange: (v: string) => void; placeholder?: string; hint?: ReactNode; rows?: number }) {
  return <Field label={label} hint={hint} wide>{(id) => <textarea id={id} rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}/>}</Field>;
}

export function Select<T extends string>({ label, value, onChange, options, hint }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; hint?: ReactNode }) {
  return <Field label={label} hint={hint}>{(id) => <div className="a-select"><select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select><ChevronDown size={15}/></div>}</Field>;
}

/** Liste de textes courts : ajout avec Entrée, suppression, réordonnancement. */
export function StringList({ label, items, onChange, placeholder, hint }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string; hint?: ReactNode }) {
  const [draft, setDraft] = useState('');
  const id = useId();
  const add = () => { const v = draft.trim(); if (v && !items.includes(v)) onChange([...items, v]); setDraft(''); };
  const move = (i: number, d: number) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  return <div className="a-field wide">
    <label htmlFor={id}>{label}</label>
    {items.length > 0 && <ul className="a-list">{items.map((it, i) => <li key={`${it}-${i}`}>
      <input aria-label={`${label} ${i + 1}`} value={it} onChange={(e) => onChange(items.map((x, j) => j === i ? e.target.value : x))}/>
      <span className="a-list-actions">
        <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp size={14}/></button>
        <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown size={14}/></button>
        <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Supprimer"><X size={14}/></button>
      </span>
    </li>)}</ul>}
    <div className="a-list-add"><input id={id} value={draft} placeholder={placeholder ?? 'Ajouter un élément puis Entrée'} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}/><button type="button" className="a-btn a-btn-ghost" onClick={add} disabled={!draft.trim()}><Plus size={15}/>Ajouter</button></div>
    {hint && <small>{hint}</small>}
  </div>;
}

/** Liste d'objets éditables, repliables, avec ajout / duplication / réordonnancement. */
export function Repeater<T>({ items, onChange, create, render, title, subtitle, addLabel, empty, duplicate, badge }: {
  items: T[]; onChange: (v: T[]) => void; create: () => T; render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  title: (item: T) => string; subtitle?: (item: T) => string; addLabel: string; empty: string; duplicate?: (item: T) => T; badge?: (item: T) => ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); setOpen(open === i ? i + d : open); };
  return <div className="a-repeater">
    {items.length === 0 && <p className="a-empty">{empty}</p>}
    {items.map((item, i) => <div className={`a-item ${open === i ? 'open' : ''}`} key={i}>
      <div className="a-item-head">
        <button type="button" className="a-item-toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
          <span className="a-item-index">{String(i + 1).padStart(2, '0')}</span>
          <span className="a-item-title"><strong>{title(item) || 'Sans titre'}</strong>{subtitle && <small>{subtitle(item)}</small>}</span>
          {badge?.(item)}
          <ChevronDown size={17} className="a-chevron"/>
        </button>
        <span className="a-item-actions">
          <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter" title="Monter"><ArrowUp size={15}/></button>
          <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Descendre" title="Descendre"><ArrowDown size={15}/></button>
          {duplicate && <button type="button" onClick={() => { const n = [...items]; n.splice(i + 1, 0, duplicate(item)); onChange(n); setOpen(i + 1); }} aria-label="Dupliquer" title="Dupliquer"><Copy size={15}/></button>}
          <button type="button" className="danger" onClick={() => { if (confirm(`Supprimer « ${title(item) || 'cet élément'} » ?`)) { onChange(items.filter((_, j) => j !== i)); setOpen(null); } }} aria-label="Supprimer" title="Supprimer"><Trash2 size={15}/></button>
        </span>
      </div>
      {open === i && <div className="a-item-body">{render(item, (patch) => onChange(items.map((x, j) => j === i ? { ...x, ...patch } : x)), i)}</div>}
    </div>)}
    <button type="button" className="a-btn a-btn-add" onClick={() => { onChange([...items, create()]); setOpen(items.length); }}><Plus size={16}/>{addLabel}</button>
  </div>;
}

export function Upload({ label, kind, value, onChange, hint, accept }: { label: string; kind: 'image' | 'cv'; value: string | null; onChange: (path: string | null) => void; hint?: ReactNode; accept: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  async function send(file: File) {
    setBusy(true); setError(null);
    try {
      const { path } = await api.upload(kind, file);
      onChange(path); setVersion(Date.now());
    } catch (e) { setError(e instanceof Error ? e.message : 'Échec de l’envoi.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  return <div className="a-field wide">
    <span className="a-label">{label}</span>
    <div className={`a-upload ${kind}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void send(f); }}>
      {kind === 'image' && <div className="a-upload-preview">{value ? <img src={`${value}${version ? `?v=${version}` : ''}`} alt=""/> : <ImagePlus size={24} strokeWidth={1.3}/>}</div>}
      <div className="a-upload-copy">
        <strong>{value ? value.split('/').pop() : 'Aucun fichier'}</strong>
        <small>Glissez un fichier ici ou choisissez-le. {kind === 'image' ? 'PNG, JPG ou WebP · 8 Mo max.' : 'PDF · 8 Mo max.'}</small>
        <div className="a-upload-actions">
          <button type="button" className="a-btn a-btn-ghost" onClick={() => input.current?.click()} disabled={busy}>{busy ? <Loader2 size={15} className="a-spin"/> : <FileUp size={15}/>}{busy ? 'Envoi…' : value ? 'Remplacer' : 'Choisir un fichier'}</button>
          {value && kind === 'image' && <button type="button" className="a-btn a-btn-ghost" onClick={() => onChange(null)}><X size={15}/>Retirer</button>}
          {value && kind === 'cv' && <a className="a-btn a-btn-ghost" href={`${value}?v=${version}`} target="_blank" rel="noreferrer">Ouvrir le PDF</a>}
        </div>
        {error && <small className="a-error">{error}</small>}
      </div>
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void send(f); }}/>
    </div>
    {hint && <small>{hint}</small>}
  </div>;
}
