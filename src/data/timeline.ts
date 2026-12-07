import { pageSections, type Section } from './content';

export type Era = { year: string; title: string; html: string; image?: string };

/** The milestones of the series ("1963 – The first broadcast" …), read from the History page's sections. Used on the home page and on History. */
export function timeline(): Era[] {
  const out: Era[] = [];
  let carry: Section['images'] = [];
  for (const s of pageSections('history')) {
    const m = /^(\d{4})\s*[–-]\s*(.+)$/.exec(s.heading);
    if (m) out.push({ year: m[1], title: m[2], html: s.html, image: (s.images[0] || carry[0] || {}).src });
    carry = /timeline/i.test(s.heading) ? s.images : [];
  }
  return out;
}
