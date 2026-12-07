// Names, menus and labels used across the site.
import type { Post, Episode } from './content';

export const SITE = {
  name: "Mutual of Omaha's Wild Kingdom",
  social: [
    ['YouTube', 'https://www.youtube.com/wildkingdom'], ['Instagram', 'https://www.instagram.com/wildkingdomtv/'],
    ['Facebook', 'https://www.facebook.com/wildkingdomtv'], ['TikTok', 'https://www.tiktok.com/@wildkingdomtv/'],
  ] as [string, string][],
};

/** The label every page carries. This is an internal creative prototype: keep this notice in place. */
export const PROTOTYPE = {
  label: 'Internal creative prototype',
  title: 'This is an internal creative prototype',
  text: 'A design playground for exploration and creative work only. It is not an official Mutual of Omaha website, and nothing here is final or approved.',
  ok: 'I understand, show me the prototype',
};

export const WRESTLE_URL = '/wrestle-the-anaconda';

export const NAV: [string, string][] = [
  ['/protecting-the-wild', 'Protecting the Wild'], ['/classic-episodes', 'Classic Episodes'], ['/animals', 'Animals'],
  ['/explore', 'Explore'], ['/the-podcast', 'Podcast'],
];
export const MENU: [string, string, string][] = [
  ['/protecting-the-wild', 'Protecting the Wild', '/cdn/v3/images/new-series/peter-rae-beach.jpg'],
  ['/classic-episodes', 'Classic Episodes', '/cdn/v3/images/history/slideshow/marlin-perkins-helicopter.webp'],
  ['/animals', 'Animal Hub', '/cdn/v3/images/heroes/cub-lions.webp'],
  ['/explore', 'Stories & Videos', '/cdn/v3/images/new-series/peter-rae-hawk.jpg'],
  ['/the-podcast', 'The Podcast', '/cdn/v3/images/podcast/podcast_promo.jpg'],
  ['/meet-our-hosts', 'Meet the Hosts', '/cdn/v3/images/promos/ptw-1-large.webp'],
  ['/history', 'History', '/cdn/v3/images/promos/cwk-1-large.webp'],
];

export const STATUS: Record<string, { label: string; i: number }> = {
  LC: { label: 'Least Concern', i: 0 }, NT: { label: 'Near Threatened', i: 1 }, VU: { label: 'Vulnerable', i: 2 },
  EN: { label: 'Endangered', i: 3 }, CR: { label: 'Critically Endangered', i: 4 },
};

export const TYPE_LABEL: Record<string, string> = { article: 'Article', video: 'Video', podcast: 'Podcast', gallery: 'Gallery' };
export const TYPE_PLURAL: Record<string, string> = { article: 'Articles', video: 'Videos', podcast: 'Podcast', gallery: 'Galleries' };
export const postUrl = (p: Pick<Post, 'type' | 'slug'>) => `/${p.type}/${p.slug}`;
export const epUrl = (e: Pick<Episode, 'slug'>) => `/classic-episodes/${e.slug}`;
