// Links and forms. Started once (from the motion layer).
//  1. Any <a href="/some-page"> on the page, whoever wrote it, is turned into a hash link (#/some-page): right-click,
//     "open in new tab" and "copy link" then work wherever the site is hosted.
//  2. A click on such a link changes the page inside the app, with the page transition.
//  3. Search forms (method="get" with an action on this site) do the same.
import { go, internalPath } from './navigation';

const fix = (a: Element) => {
  const h = a.getAttribute('href');
  if (h && h[0] === '/' && internalPath(h)) a.setAttribute('href', '#' + h);
};
/** Fix every link inside `root` right now (the page calls this as soon as it is on screen). */
export const fixLinks = (root: ParentNode & Partial<Element>) => {
  if (root.matches && root.matches('a[href^="/"]')) fix(root as Element);
  root.querySelectorAll('a[href^="/"]').forEach(fix);
};

let started = false;
export function startLinks() {
  if (started) return; started = true;
  fixLinks(document.body);
  new MutationObserver((list) => list.forEach((m) => {
    if (m.type === 'attributes') fix(m.target as Element);
    else m.addedNodes.forEach((n) => { if (n.nodeType === 1) fixLinks(n as Element); });
  })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest && (e.target as Element).closest('a[href]');
    if (!a || a.getAttribute('target') === '_blank' || a.hasAttribute('download')) return;
    const to = internalPath(a.getAttribute('href'));
    if (to === null) return;
    e.preventDefault();
    document.querySelectorAll('dialog[open]:not([data-notice])').forEach((d) => (d as HTMLDialogElement).close());
    go(to);
  });

  document.addEventListener('submit', (e) => {
    const f = e.target as HTMLFormElement;
    if (e.defaultPrevented || (f.getAttribute('method') || 'get').toLowerCase() !== 'get') return;
    const to = internalPath(f.getAttribute('action'));
    if (to === null) return;
    e.preventDefault();
    const q = new URLSearchParams();
    new FormData(f).forEach((v, k) => { if (typeof v === 'string' && v.trim()) q.set(k, v.trim()); });
    document.querySelectorAll('dialog[open]:not([data-notice])').forEach((d) => (d as HTMLDialogElement).close());
    go(to.split('?')[0] + (q.size ? '?' + q : ''));
  });
}
