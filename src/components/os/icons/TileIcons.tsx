import { BarChart3, Globe, LineChart, MessageSquare, Utensils, type LucideIcon } from 'lucide-react';
import type { Project, ProjectGlyph } from '@/data/portfolio';

const glyphs: Record<ProjectGlyph, LucideIcon> = {
  food: Utensils,
  chat: MessageSquare,
  line: LineChart,
  bar: BarChart3,
  globe: Globe,
};

const fill = (color: string) => ({ backgroundImage: `linear-gradient(165deg, ${color})` });

/** An app icon for a project. It fills whatever box it is put in. */
export function ProjectIcon({ project }: { project: Project }) {
  const Glyph = glyphs[project.glyph];
  return (
    <span className="tile-icon" style={fill(project.color)} aria-hidden>
      <Glyph strokeWidth={2.1} />
    </span>
  );
}

/** A company's first letter on its own colour. */
export function Monogram({ name, color }: { name: string; color: string }) {
  return (
    <span className="tile-icon" style={fill(color)} aria-hidden>
      <svg viewBox="0 0 24 24">
        <text x="12" y="12.6" textAnchor="middle" dominantBaseline="central" fontSize="14.5" fontWeight="650" fill="white">
          {name[0]}
        </text>
      </svg>
    </span>
  );
}
