// Pictures. The live site had an image server that resized on request; here every size a page can ask for
// was made in advance (public/media, public/cdn) and src/data/image-manifest.json lists which widths exist per picture.
import manifest from '../data/image-manifest.json';

const SIZES = manifest as unknown as Record<string, number[] | number>;
const LADDER = [320, 640, 1600];   // the sizes that were made (a picture narrower than a step is kept at its own width)
export const PLACEHOLDER = '/img/placeholder.svg';
export const STAND_BY = '/img/stand-by.svg';   // the picture for videos that are private on YouTube

/** Full-bleed heroes are cropped to the viewport height on phones, so they need a wider source than the screen. */
export const HERO_SIZES = '(max-width: 700px) 300vw, 100vw';

/** The address of a file in /public. The site is built to run from any folder, so local paths never start at the domain root. */
export const asset = (p: string) => (/^\/(?!\/)/.test(p || '') ? import.meta.env.BASE_URL + p.slice(1) : p);

export const resizable = (src: string) => /^\/(media|cdn|uploads)\//.test(src || '') && !/\.(svg|gif)$/i.test(src);

/** The ready-made file closest to the width asked for, and how wide it really is. */
export function sized(src: string, w: number): { url: string; w: number } {
  const have = SIZES[src] as number[] | undefined;
  if (!Array.isArray(have) || !have.length) return { url: PLACEHOLDER, w: 0 };
  const want = LADDER.find((x) => x >= w) || LADDER[LADDER.length - 1];
  const got = have.find((x) => x >= want) || have[have.length - 1];
  return { url: `${src}.w${got}.webp`, w: got };
}

/** rs('/cdn/x.jpg', 800): the address of that picture about 800 px wide. A crop ({ h, fx }) only exists where the old site used one. */
export function rs(src: string, w: number, crop?: { h: number; fx: number }): string {
  if (!resizable(src)) return asset(src);
  if (crop) {
    const cw = LADDER.find((x) => x >= w) || 1600, ch = LADDER.find((x) => x >= crop.h) || 1600, fx = Math.round(crop.fx * 100);
    if (SIZES[`${src}|${cw}|${ch}|${fx}`]) return asset(`${src}.w${cw}h${ch}x${fx}.webp`);
  }
  return asset(sized(src, w).url);
}

/** src, srcSet and sizes for an <img>, like the old img() helper. YouTube stills get YouTube's own sizes. */
export function imgAttrs(src: string, widths = [480, 800, 1200], sizes = '100vw'): { src: string; srcSet?: string; sizes?: string } {
  const yt = /^https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\/(maxresdefault|hqdefault)\.jpg$/.exec(src);
  if (yt) {
    const base = `https://i.ytimg.com/vi/${yt[1]}/`;
    const set = [`${base}mqdefault.jpg 320w`, `${base}hqdefault.jpg 480w`, ...(yt[2] === 'maxresdefault' ? [`${base}sddefault.jpg 640w`, `${base}maxresdefault.jpg 1280w`] : [])].join(', ');
    return { src: `${base}hqdefault.jpg`, srcSet: set, sizes };
  }
  if (!resizable(src)) return { src: asset(src) };
  const seen = new Set<string>();
  const set = widths.map((w) => sized(src, w)).filter((s) => s.w && !seen.has(s.url) && seen.add(s.url)).map((s) => `${asset(s.url)} ${s.w}w`);
  if (!set.length) return { src: asset(PLACEHOLDER) };
  return { src: rs(src, widths[Math.min(1, widths.length - 1)]), srcSet: set.join(', '), sizes };
}

/** Texts from the old CMS carry pictures as /media/… addresses: point them at this site's folder. */
export const fixHtml = (html?: string) => String(html || '').replace(/(\s(?:src|poster)=")(\/(?:media|cdn|uploads|img)\/)/g, (_, a, b) => a + asset(b));
