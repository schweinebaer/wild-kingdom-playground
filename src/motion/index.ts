// Starts and stops the motion layer for a page. Called by <PageMotion /> (src/app/PageMotion.tsx) whenever a page comes on screen.
import { ScrollTrigger, openPage, jumpTo, lenis, $$ } from './core';
import { startChrome, pageChrome } from './chrome';
import { pageCursor } from './cursor';
import { initFeatures } from './features';
import { fixLinks } from '../app/links';
import { currentPath, currentHash } from '../app/navigation';

let started = false, cameFrom = '';
const scrolled = new Map<string, number>();   // where each history entry was scrolled to, for the back button

export function startPage({ back, key }: { back: boolean; key: string }): () => void {
  if (typeof window === 'undefined') return () => {};
  const main = document.getElementById('main')!, path = currentPath();
  const entry = key + '|' + location.hash;   // one history entry (a typed address has no key of its own)
  fixLinks(main);
  $$('dialog[open]:not([data-notice])').forEach((d) => d.close());   // menu and search do not travel to the next page
  if (!started) { started = true; startChrome(); }
  if (lenis && !document.querySelector('dialog[open]')) lenis.start();   // a viewer that was open on the page just left can no longer release the scrolling itself
  const close = openPage(() => { pageChrome(cameFrom); pageCursor(); initFeatures(); });

  // a new page starts at the top (or at the part named in the address); going back returns to where one was
  ScrollTrigger.refresh();
  const part = !back && currentHash() ? document.getElementById(currentHash().slice(1)) : null;
  jumpTo(back ? scrolled.get(entry) || 0 : part ? Math.max(0, part.getBoundingClientRect().top + scrollY - 150) : 0);
  ScrollTrigger.update();
  // pictures that arrive later change the height of the page: measure again
  const pending = $$('img', main).filter((im) => im.loading !== 'lazy' && !im.complete);
  let left = pending.length, t = 0;
  const again = () => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 120); };
  pending.forEach((im) => { const done = () => { if (--left <= 0) again(); }; im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); });

  return () => { clearTimeout(t); scrolled.set(entry, scrollY); cameFrom = path; close(); };
}
