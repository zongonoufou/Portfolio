import rawConfig from './site.json';

export interface Credential {
  name: string;
  issuer?: string;
  date?: string;
  url?: string;
}
export interface Writeup {
  title: string;
  description: string;
  url: string;
}
export type CallStatus = 'open' | 'closed' | 'draft';
/** Appel à participation : un projet pour lequel Noufou recherche des contributeurs. */
export interface ParticipationCall {
  id: string;
  title: string;
  status: CallStatus;
  projectId: string | null;
  summary: string;
  description: string;
  roles: string[];
  skills: string[];
  commitment: string;
  location: string;
  deadline: string | null;
}
export interface SiteConfig {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  location: string;
  timezone: string;
  siteUrl: string | null;
  email: string | null;
  github: string | null;
  linkedin: string | null;
  contactForm: { formspreeId: string | null; web3formsKey: string | null };
  portrait: string | null;
  portraitAlt: string;
  cvUrl: string;
  projectLinks: Record<string, { github: string | null; demo: string | null }>;
  experienceDates: { education: string | null; web: string | null; universalMetal: string | null };
  universalMetalResponsibilities: string[];
  certifications: { obtained: Credential[]; completedCourses: Credential[]; inPreparation: Credential[] };
  ctfWriteups: Writeup[];
  calls: ParticipationCall[];
}

export const site = rawConfig as SiteConfig;
export function safeUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

/** Real delivery endpoint for the contact form, if one is configured. */
export function contactEndpoint(): { url: string; extra: Record<string, string> } | null {
  const { formspreeId, web3formsKey } = site.contactForm ?? { formspreeId: null, web3formsKey: null };
  if (formspreeId && /^[A-Za-z0-9]+$/.test(formspreeId)) return { url: `https://formspree.io/f/${formspreeId}`, extra: {} };
  if (web3formsKey && /^[A-Za-z0-9-]+$/.test(web3formsKey)) return { url: 'https://api.web3forms.com/submit', extra: { access_key: web3formsKey, from_name: 'Portfolio ZONGO Noufou' } };
  return null;
}

/** Un appel est ouvert s'il est publié comme tel et que sa date limite n'est pas dépassée. */
export function isCallOpen(call: ParticipationCall, now = new Date()): boolean {
  if (call.status !== 'open') return false;
  if (!call.deadline) return true;
  const end = new Date(`${call.deadline}T23:59:59`);
  return Number.isNaN(end.getTime()) || end >= now;
}
