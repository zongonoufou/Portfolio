import rawProjects from './projects.json';

export type ProjectCategory = 'backend' | 'design' | 'security';
export const projectColors = ['blue', 'lavender', 'sand', 'sage'] as const;

/** Contenu éditable dans l'espace d'administration (src/data/projects.json). */
export interface ProjectData {
  id: string;
  title: string;
  category: ProjectCategory;
  eyebrow: string;
  summary: string;
  image: string;
  imageAlt: string;
  stack: string[];
  status: string;
  role: string;
  context: string;
  approach: string;
  contributions: string[];
  architecture: string[];
  outcome: string;
  disclosure?: string;
  color: string;
}
export interface Project extends ProjectData { number: string }

export const projects: Project[] = (rawProjects as ProjectData[]).map((p, i) => ({ ...p, number: String(i + 1).padStart(2, '0') }));
export const projectCount = String(projects.length).padStart(2, '0');
