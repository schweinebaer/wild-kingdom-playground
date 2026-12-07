// The content, all of it static. It was exported once from the earlier demo's CMS and now simply lives in JSON files:
//   posts.json (articles, videos, podcast episodes, galleries; their long texts are in post-texts/ and load when a story opens),
//   episodes.json (the classic series), animals.json (the Animal Hub), pages.json (sections of the "about" pages), quizzes.json.
// To change content, edit those files. There is no database and no editor behind this site.
import EPISODES from './episodes.json';
import POSTS from './posts.json';
import ANIMALS from './animals.json';
import PAGES from './pages.json';
import QUIZZES from './quizzes.json';
import REDIRECTS from './redirects.json';
import { slugify } from '../lib/format';
import { ytThumb } from '../lib/youtube';

export type Episode = { slug: string; title: string; season: string; ep: number; yt: string; date: string; description: string; keywords: string[]; ytHd?: boolean; animals?: string[] };
export type Post = { type: 'article' | 'video' | 'podcast' | 'gallery'; slug: string; title: string; seoTitle?: string; description?: string; summary?: string; date?: string; keywords?: string[]; hero?: string; heroAlt?: string; card?: string; yt?: string; ytHd?: boolean; readMins?: number; animals?: string[]; order?: number; links?: Record<string, string>; epNo?: number; gallery?: { src: string; alt?: string; caption?: string }[]; texts: number; hasBody: boolean; hasTranscript: boolean };
export type Animal = { slug: string; name: string; sci: string; cls: string; status: 'LC' | 'NT' | 'VU' | 'EN' | 'CR'; region: string; habitat: string; range: string; diet: string; lifespan: string; size: string; stat: { n: string; l: string }; intro: string; facts: string[]; faq: { q: string; a: string }[]; image?: string; credit?: { author: string; license: string; source: string }; track: string; trackNote?: string; statusNote?: string; comeback?: any; species?: string; not?: string; group?: string; groupName?: string };
export type Section = { heading: string; level?: number; html: string; images: { src: string; alt?: string }[]; links: { href: string; text: string }[]; yt?: string };
export type Quiz = { title: string; slug: string; intro?: string; featured?: boolean; questions: { text: string; answers: string[]; correct: number; explain?: string; image?: string; reveal?: string }[]; results: { low: string; mid: string; high: string } };
export type Season = { name: string; key: string; episodes: Episode[] };

const eps = EPISODES as unknown as Episode[];
const live = POSTS as unknown as Post[];
const animals = ANIMALS as unknown as Animal[];
const pages = PAGES as unknown as Record<string, Section[]>;
const quizzes = QUIZZES as unknown as Quiz[];

const seasonList: Season[] = [];
for (const e of eps) {
  let s = seasonList.find((x) => x.name === e.season);
  if (!s) seasonList.push((s = { name: e.season, key: slugify(e.season), episodes: [] }));
  s.episodes.push(e);
}

// Which stories and episodes belong to an animal: species-level matches are stored on each item ("animals"),
// family-level ones ("more about sharks") are worked out here from the animal's "group" pattern.
type Related = { episodes: Episode[]; posts: Post[]; groupEpisodes: Episode[]; groupPosts: Post[] };
const rel: Record<string, Related> = {};
const camel = (k?: string[]) => (k || []).map((x) => x.replace(/([a-z])([A-Z])/g, '$1 $2')).join(' ');
for (const a of animals) {
  const g = a.group ? new RegExp(a.group, 'i') : null;
  const mine = (x: { animals?: string[] }) => (x.animals || []).includes(a.slug);
  rel[a.slug] = {
    episodes: eps.filter(mine),
    posts: live.filter(mine),
    groupEpisodes: g ? eps.filter((e) => !mine(e) && g.test(`${e.title} . ${camel(e.keywords)} . ${e.description}`)) : [],
    groupPosts: g ? live.filter((p) => !mine(p) && g.test(`${p.title} . ${p.seoTitle || ''}`)) : [],
  };
}
const epBySlug = new Map(eps.map((e) => [e.slug, e]));
const postByKey = new Map(live.map((p) => [`${p.type}/${p.slug}`, p]));
const animalBySlug = new Map(animals.map((a) => [a.slug, a]));

export const episodes = () => eps;
export const seasons = () => seasonList;
export const episode = (slug: string) => epBySlug.get(slug);
export const posts = (type?: string) => (type ? live.filter((p) => p.type === type) : live);
export const post = (type: string, slug: string) => postByKey.get(`${type}/${slug}`);
export const pageSections = (key: string): Section[] => pages[key] || [];
export const allAnimals = () => animals;
export const animal = (slug: string) => animalBySlug.get(slug);
export const related = (slug: string): Related => rel[slug] || { episodes: [], posts: [], groupEpisodes: [], groupPosts: [] };
export const redirectFor = (p: string): string | undefined => (REDIRECTS as Record<string, string>)[p];

// Best available picture for a post / animal.
export const postImage = (p: Post) => p.hero || p.card || (p.yt ? ytThumb(p.yt, p.ytHd) : '');
// Videos and podcasts always have a YouTube still; articles use their own hero picture.
export const cardImage = (p: Post) => ((p.type === 'podcast' || p.type === 'video') && p.yt ? ytThumb(p.yt, p.ytHd) : (p.hero || p.card || (p.yt ? ytThumb(p.yt, p.ytHd) : '')));
export const animalImage = (a: Animal) => a.image || '';

/** Episode clips of the current series, in the order the series page lists them. */
export function seriesClips(): Post[] {
  const out: Post[] = [];
  for (const sec of pages.protecting_the_wild || []) {
    for (const l of sec.links || []) {
      const m = /^\/(video)\/([a-z0-9-]+)/.exec(l.href || '');
      const p = m && postByKey.get(`${m[1]}/${m[2]}`);
      if (p && !out.includes(p)) out.push(p);
    }
  }
  return out.length >= 4 ? out : live.filter((p) => p.type === 'video');
}

export function search(q: string, limit = 8) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return { animals: [] as Animal[], episodes: [] as Episode[], posts: [] as Post[] };
  const hit = (s: string) => { const t = s.toLowerCase(); return terms.every((w) => t.includes(w)); };
  return {
    animals: animals.filter((a) => hit(`${a.name} ${a.sci} ${a.cls}`)).slice(0, 5),
    episodes: eps.filter((e) => hit(`${e.title} ${e.season} ${(e.keywords || []).join(' ')}`)).slice(0, limit),
    posts: live.filter((p) => hit(`${p.title} ${p.type} ${(p.keywords || []).join(' ')}`)).slice(0, limit),
  };
}

export const allQuizzes = () => quizzes;
export const quiz = (slug: string) => quizzes.find((q) => q.slug === slug);
export const featuredQuiz = () => quizzes.find((q) => q.featured) || quizzes[0];

// The long texts (story and transcript) are kept out of the first download and fetched when a story is opened.
const textFiles = import.meta.glob('./post-texts/*.json') as Record<string, () => Promise<{ default: Record<string, { body: string; transcript: string }> }>>;
export async function postTexts(p: Post): Promise<{ body: string; transcript: string }> {
  if (p.texts < 0) return { body: '', transcript: '' };
  const load = textFiles[`./post-texts/texts-${String(p.texts).padStart(2, '0')}.json`];
  const file = load ? (await load()).default : {};
  return file[`${p.type}/${p.slug}`] || { body: '', transcript: '' };
}
