// The site's small line icons. <Icon name="arrow" /> in a component; iconHtml('arrow') where markup is built as a string.
const stroke = (d: string) => ({ viewBox: '0 0 24 24', size: 24, filled: false, d });

export const ICONS = {
  play: { viewBox: '0 0 24 24', size: 24, filled: true, d: '<path d="M8 5.1v13.8a1 1 0 0 0 1.5.86l11.4-6.9a1 1 0 0 0 0-1.72L9.5 4.24A1 1 0 0 0 8 5.1Z"/>' },
  arrow: stroke('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowUpRight: stroke('<path d="M7 17 17 7M8 7h9v9"/>'),
  search: stroke('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  close: stroke('<path d="M6 6l12 12M18 6 6 18"/>'),
  menu: stroke('<path d="M4 8h16M4 16h16"/>'),
  mic: stroke('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  doc: stroke('<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>'),
  grid: stroke('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'),
  shuffle: stroke('<path d="M3 7h3.5c3 0 4.5 2 6 5s3 5 6 5H21M18 14l3 3-3 3M3 17h3.5c1.4 0 2.5-.5 3.4-1.300M14.200 8.300C15.200 7.500 16.400 7 18.500 7H21M18 4l3 3-3 3"/>'),
  chevron: stroke('<path d="m9 6 6 6-6 6"/>'),
  chevronDown: stroke('<path d="m6 9 6 6 6-6"/>'),
  clock: stroke('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  paw: { viewBox: '0 0 64 64', size: 64, filled: true, d: '<ellipse cx="14" cy="26" rx="6" ry="8.500" transform="rotate(-18 14 26)"/><ellipse cx="26.500" cy="15" rx="6" ry="9"/><ellipse cx="40" cy="15.500" rx="6" ry="9" transform="rotate(8 40 15.500)"/><ellipse cx="51" cy="27.500" rx="5.600" ry="8" transform="rotate(22 51 27.500)"/><path d="M32.500 30c-9 0-17 8.500-17 17 0 6 4.600 9 9.500 8.200 3.200-.5 5-1.600 7.500-1.600s4.300 1.100 7.500 1.600c4.900.8 9.500-2.200 9.500-8.200 0-8.500-8-17-17-17Z"/>' },
  // the anaconda game
  sound: stroke('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="wr-waves" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="wr-mute" d="m16 9.500 5 5M21 9.500l-5 5"/>'),
  gift: stroke('<rect x="4" y="9" width="16" height="11" rx="1.500"/><path d="M3 9h18M12 9v11M12 9c-1.500-4-6-4-5-1 .500 1.200 3 1 5 1Zm0 0c1.500-4 6-4 5-1-.500 1.200-3 1-5 1Z"/>'),
  check: stroke('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  power: { viewBox: '0 0 24 24', size: 24, filled: false, d: '<path d="M12 3v9M7 6.6a8 8 0 1 0 10 0"/>', strokeWidth: 2.4, plain: true },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  const i = ICONS[name] as any;
  if (i.filled) return <svg viewBox={i.viewBox} width={i.size} height={i.size} fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: i.d }} />;
  if (i.plain) return <svg viewBox={i.viewBox} width={i.size} height={i.size} fill="none" stroke="currentColor" strokeWidth={i.strokeWidth} strokeLinecap="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: i.d }} />;
  return <svg viewBox={i.viewBox} width={i.size} height={i.size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: i.d }} />;
}

/** The same icon as an HTML string. */
export function iconHtml(name: IconName): string {
  const i = ICONS[name] as any;
  if (i.filled) return `<svg viewBox="${i.viewBox}" width="${i.size}" height="${i.size}" fill="currentColor" aria-hidden="true">${i.d}</svg>`;
  return `<svg viewBox="${i.viewBox}" width="${i.size}" height="${i.size}" fill="none" stroke="currentColor" stroke-width="${i.strokeWidth || 1.8}" stroke-linecap="round"${i.plain ? '' : ' stroke-linejoin="round"'} aria-hidden="true">${i.d}</svg>`;
}
