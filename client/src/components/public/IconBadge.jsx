import {
  Award,
  BedDouble,
  BookOpen,
  Building2,
  Bus,
  FlaskConical,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Lamp,
  Library,
  Lightbulb,
  MapPin,
  Monitor,
  School,
  ShieldCheck,
  Sparkles,
  Trophy,
  Utensils,
  Wifi,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const ICONS = {
  Award,
  BedDouble,
  BookOpen,
  Building2,
  Bus,
  FlaskConical,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Lamp,
  Library,
  Lightbulb,
  MapPin,
  Monitor,
  School,
  ShieldCheck,
  Sparkles,
  Trophy,
  Utensils,
  Wifi,
};

export default function IconBadge({ name, className }) {
  const Icon = ICONS[name] || School;
  return (
    <span
      className={cn(
        'grid h-12 w-12 place-items-center rounded-2xl border border-forest-900/10 bg-forest-50 text-forest-700',
        className,
      )}
      aria-hidden="true"
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}
