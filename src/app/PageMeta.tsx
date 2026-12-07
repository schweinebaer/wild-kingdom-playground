import { useLayoutEffect } from 'react';
import { SITE, PROTOTYPE } from '../data/site';

type Meta = { title: string; cls?: string; track?: string; home?: boolean };

/** The browser-tab title for a page. */
export const fullTitle = ({ title, home }: Meta) =>
  home ? `${SITE.name} | Wildlife Stories and Classic Episodes` : /wild kingdom/i.test(title) || title.length > 50 ? title : `${title} | Wild Kingdom`;

/** Only for the checking tool in /tools: it collects what a page asked for while it is rendered outside a browser. */
export const metaProbe: { current: null | ((m: { title: string; cls: string; track: string }) => void) } = { current: null };

/** Every page renders one of these. It sets the tab title, the classes on <body> (page-dark = light header text over a dark hero,
    page-home …) and which animal's footprints the cursor leaves on this page (`track`: paw, canid, cat, bear, hoof, bird, round, reptile, snake, water, tapir). */
export function PageMeta(m: Meta) {
  const title = fullTitle(m), cls = m.cls || '', track = m.track || '';
  if (metaProbe.current) metaProbe.current({ title, cls, track });
  useLayoutEffect(() => {
    document.title = `${title} · ${PROTOTYPE.label}`;
    document.body.className = cls;
    if (track) document.body.dataset.track = track; else delete document.body.dataset.track;
  }, [title, cls, track]);
  return null;
}
