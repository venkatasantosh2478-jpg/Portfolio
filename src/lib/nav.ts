import { useMemo } from 'react';
import { useContent } from './content';

export const ALL_NAV = [
  { key: 'home', to: '/', label: 'Home' },
  { key: 'about', to: '/about', label: 'About' },
  { key: 'projects', to: '/projects', label: 'Projects' },
  { key: 'skills', to: '/skills', label: 'Skills' },
  { key: 'experience', to: '/experience', label: 'Experience' },
  { key: 'achievements', to: '/achievements', label: 'Achievements' },
  { key: 'resume', to: '/resume', label: 'Resume' },
  { key: 'contact', to: '/contact', label: 'Contact' },
];

/** Navigation follows the admin-managed section order and visibility. */
export function useNavItems() {
  const { content } = useContent();
  return useMemo(() => {
    const byKey = new Map(ALL_NAV.map((n) => [n.key, n]));
    const ordered = content.sections.filter((s) => s.visible && byKey.has(s.key)).map((s) => byKey.get(s.key)!);
    const home = byKey.get('home')!;
    return ordered.length ? ordered : [home];
  }, [content.sections]);
}
