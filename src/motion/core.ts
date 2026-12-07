// The base of the motion layer: the animation libraries, a few helpers, and the "page scope".
//
// The pages themselves are plain markup. What moves is switched on by attributes in that markup
// (data-reveal, data-split, data-rail, data-cursor="Watch" …) and by the functions in ./features, which run once
// for every page that comes on screen. Everything they start through the helpers below (listen, nextFrame, wait,
// viewObserver, and anything made with GSAP) stops by itself when the page goes away.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const inBrowser = typeof window !== 'undefined';
if (inBrowser) gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };
export const G = gsap;

const mq = (q: string) => inBrowser && matchMedia(q).matches;
/** The visitor asked their system for less motion: no smooth scrolling, no page transitions, things simply appear. */
export const reduce = mq('(prefers-reduced-motion: reduce)');
/** A mouse or trackpad (not a touch screen). */
export const fine = mq('(hover: hover) and (pointer: fine)');
export const wide = () => innerWidth >= 900;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const $ = (s: string, r: ParentNode = document): any => r.querySelector(s);
export const $$ = (s: string, r: ParentNode = document): any[] => [...r.querySelectorAll(s)];
export const escH = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
/** The markup inside a <template>. */
export const tplHtml = (t: any): string => (!t ? '' : t.innerHTML || [...t.childNodes].map((n: any) => n.outerHTML || n.textContent || '').join(''));

/* ---------- the opening curtain plays on the first page of a browser session; that page waits a little longer with its own entrance */
let first = inBrowser && document.documentElement.classList.contains('intro');
export const isIntro = () => first;

/* ---------- smooth scrolling on desktop pointers only; phones keep native scroll */
export let lenis: Lenis | null = null;
export function startLenis() {
  if (lenis || !fine || reduce) return;
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const scrollToEl = (el: HTMLElement, offset = -150) =>
  (lenis ? lenis.scrollTo(el, { offset }) : window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? 'auto' : 'smooth' }));
/** Jump (no animation) to a scroll position. */
export const jumpTo = (y: number) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };

/* ---------- the page scope */
type Scope = { alive: boolean; stop: (() => void)[]; signal: AbortSignal | undefined; ctx: gsap.Context | null };
let scope: Scope = { alive: false, stop: [], signal: undefined, ctx: null };

/** Start a page: `init` runs with a fresh scope. Returns the function that ends it again. */
export function openPage(init: () => void): () => void {
  const ac = new AbortController();
  const s: Scope = (scope = { alive: true, stop: [], signal: ac.signal, ctx: null });
  s.ctx = gsap.context(init);
  return () => {
    s.alive = false; first = false; ac.abort();
    s.stop.forEach((fn) => { try { fn(); } catch { /* the page is going away anyway */ } });
    s.ctx!.revert();
  };
}
/** Run something when this page goes away. */
export const onLeave = (fn: () => void) => { scope.stop.push(fn); };
/** addEventListener that is taken off again when this page goes away. Needed for window and document; elements of the page go away with it. */
export const listen = (target: EventTarget, type: string, fn: any, opts: AddEventListenerOptions = {}) => target.addEventListener(type, fn, { ...opts, signal: scope.signal });
/** requestAnimationFrame that no longer fires once this page is gone. */
export const nextFrame = (fn: (t: number) => void) => { const s = scope; return requestAnimationFrame((t) => { if (s.alive) fn(t); }); };
/** setTimeout that no longer fires once this page is gone. */
export const wait = (fn: () => void, ms?: number) => { const s = scope; return setTimeout(() => { if (s.alive) fn(); }, ms) as unknown as number; };
export const viewObserver = (cb: IntersectionObserverCallback, opts?: IntersectionObserverInit) => { const o = new IntersectionObserver(cb, opts); scope.stop.push(() => o.disconnect()); return o; };
export const sizeObserver = (cb: ResizeObserverCallback) => { const o = new ResizeObserver(cb); scope.stop.push(() => o.disconnect()); return o; };
/** For work that finishes later (a download, the fonts): `const alive = pageAlive()` now, `if (!alive()) return` then. */
export const pageAlive = () => { const s = scope; return () => s.alive; };
/** Like pageAlive, for GSAP: animations made inside add(() => …) later still belong to this page and are cleaned up with it. */
export const contextAdder = () => { const s = scope; return (fn: () => void) => { if (s.alive && s.ctx) s.ctx.add(fn); }; };

/** A small change inside a page (filtering a list) as a view transition: a plain cross-fade, not the page transition. */
export function vt(fn: () => void): { finished: Promise<unknown> } {
  if (!inBrowser || !(document as any).startViewTransition || reduce) { fn(); return { finished: Promise.resolve() }; }
  const html = document.documentElement; html.classList.add('vt-soft');
  const t = (document as any).startViewTransition(fn);
  t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
  const done = () => { html.classList.toggle('vt-soft', false); };
  return { finished: t.finished.then(done, done) };   // a skipped transition is not an error
}
