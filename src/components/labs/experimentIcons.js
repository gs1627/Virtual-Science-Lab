import {
  Atom,
  Beaker,
  Clock,
  Compass,
  Dna,
  Filter,
  FlaskConical,
  Gauge,
  Microscope,
  Sparkles,
  Split,
  Sun,
  Target,
  Zap,
} from 'lucide-react';

export const EXPERIMENT_ICON_MAP = {
  Atom,
  Beaker,
  Clock,
  Compass,
  Dna,
  Filter,
  FlaskConical,
  Gauge,
  Microscope,
  Sparkles,
  Split,
  Sun,
  Target,
  Zap,
};

export function getExperimentIcon(iconName) {
  return EXPERIMENT_ICON_MAP[iconName] || Atom;
}

export function getSubjectAccent(subject) {
  if (subject === 'Physics') return 'var(--accent-physics)';
  if (subject === 'Chemistry') return 'var(--accent-chemistry)';
  return 'var(--accent-biology)';
}

export function getSubjectLabPath(subject) {
  if (subject === 'Physics') return '/physics';
  if (subject === 'Chemistry') return '/chemistry';
  if (subject === 'Biology') return '/biology';
  return '/experiments';
}
