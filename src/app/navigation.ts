// Moving between pages. The site uses "hash" addresses (…/index.html#/animals/gray-wolf) so it runs from any folder
// on any static host, with no server rules. Markup can keep writing plain links (<a href="/animals">): links.ts turns them
// into hash links, and go() is the way to change the page from code.
let router: any = null;
export const setRouter = (r: any) => { router = r; };

const FILE = /^\/(media|cdn|img|audio|assets|uploads)\//;
const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** '/animals/gray-wolf?x=1' for a link that points to a page of this site ('/…', '#/…' or its full address), otherwise null. */
export function internalPath(href: string | null | undefined): string | null {
  if (!href) return null;
  if (href.startsWith('#/')) return href.slice(1);
  if (/^\/(?!\/)/.test(href)) return FILE.test(href) ? null : href;
  try {
    const u = new URL(href, location.href);
    if (u.origin === location.origin && u.pathname === location.pathname && u.hash.startsWith('#/')) return u.hash.slice(1);
  } catch { /* not an address */ }
  return null;
}

/** The page a link element leads to (path only, without ?query), or '' if it leaves the site. */
export const linkPath = (a: Element | null) => (internalPath(a && a.getAttribute('href')) || '').split('?')[0];

/** The page that is open right now, e.g. '/animals/gray-wolf'. */
export const currentPath = () => (router ? router.state.location.pathname : '/');
/** The part of the page named in the address ('#peter-gros' in /meet-our-hosts#peter-gros), or ''. */
export const currentHash = (): string => (router ? router.state.location.hash : '');

/** The motion layer hooks in here to prepare the page transition (which card's picture grows into the next hero). */
export const hooks = { before: (_path: string) => {} };

/** Open another page. `transition: false` swaps it in without the page transition. */
export function go(to: string, opts: { transition?: boolean; replace?: boolean; state?: unknown } = {}) {
  const path = internalPath(to) ?? to;
  if (!router) { location.hash = '#' + path; return; }
  if (opts.transition !== false) hooks.before(path.split(/[?#]/)[0]);
  return router.navigate(path, { replace: opts.replace, state: opts.state, flushSync: true, viewTransition: opts.transition !== false && !reduce() });
}
