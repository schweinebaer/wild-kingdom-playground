import { Fragment, type ReactNode } from 'react';
import { PageMeta } from '../app/PageMeta';
import { PageHero } from '../components/sections/PageHero';
import { Icon } from '../components/ui/Icon';
import { Img } from '../components/ui/Img';
import { Rail, Player, Rich } from '../components/ui/bits';
import { PostCard } from '../components/cards/cards';
import { clip, decode } from '../lib/format';
import * as db from '../data/content';
import type { Post, Section } from '../data/content';

// The two "about" pages that are built from sections of text: what each one is called and where its text lives in src/data/pages.json.
const PAGES: Record<'awards' | 'collaborators', { key: string; k: string; title: ReactNode; tabTitle: string; image?: string }> = {
  awards: { key: 'awards_and_recognition', k: 'Recognition', title: <>Awards and<br />recognition</>, tabTitle: 'Wild Kingdom Awards and Recognition' },
  collaborators: { key: 'collaborators', k: 'Working together', title: <>Conservation<br />collaborators</>, tabTitle: 'Wild Kingdom Conservation Collaborators', image: '/cdn/v3/images/collaborators/hero.jpg' },
};
// sections of the old site that were page furniture, not content
const SKIP = /recent posts|newsletter|all set|fiercely|in our nature|^learn more about|social media/i;

const postFromHref = (href?: string): Post | null => { const m = /^\/(article|video|podcast|gallery)\/([a-z0-9-]+)/.exec(href || ''); return (m && db.post(m[1], m[2])) || null; };

/** Sections of text as alternating picture-and-text blocks. A section that is only a list of story links becomes a rail of cards;
    one with a video gets a player; links that do not lead to a story become buttons.
    Pictures unfold (data-reveal="clip") and texts fade up (data-reveal) as they scroll in: src/motion/features/scroll-effects.ts. */
function SplitSections({ secs }: { secs: Section[] }) {
  let n = 0;
  return (
    <>
      {secs.map((s, idx) => {
        const cards = s.links.map((l) => postFromHref(l.href)).filter(Boolean) as Post[];
        if (!s.html && cards.length) return (
          <Fragment key={idx}>
            <div className="wrap sub-head"><h3 className="h-md">{s.heading}</h3></div>
            <Rail label={s.heading}>{cards.map((p) => <PostCard key={p.type + p.slug} p={p} />)}</Rail>
          </Fragment>
        );
        if (!s.html && !s.yt) return null;
        const im = s.images[0];
        const flip = n++ % 2 ? ' is-flip' : '';
        const btns = s.links.filter((l) => !postFromHref(l.href)).slice(0, 2);
        return (
          <div key={idx} className={`wrap split${flip}${im || s.yt ? '' : ' split-text'}`}>
            {s.yt ? <div className="split-media"><Player yt={s.yt} title={s.heading} /></div> : im ? <div className="split-media" data-reveal="clip"><Img src={im.src} alt={im.alt} sizes="(min-width: 900px) 50vw, 100vw" /></div> : null}
            <div className="split-copy"><h2 className="h-lg" data-split="">{s.heading}</h2><Rich html={s.html} data-reveal="" />
              {btns.length ? <div className="btn-row" data-reveal="">{btns.map((l, i) => <a key={i} className={i ? 'link-arrow' : 'btn btn-dark'} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}><span>{l.text}</span><Icon name="arrow" /></a>)}</div> : null}</div>
          </div>
        );
      })}
    </>
  );
}

/** "Awards and recognition" and "Conservation collaborators": a hero whose lede is the start of the first section, then the rest of the sections. */
export default function SectionsPage({ page }: { page: 'awards' | 'collaborators' }) {
  const def = PAGES[page];
  const secs = db.pageSections(def.key);
  const first = secs[0] || ({} as Section);
  return (
    <>
      <PageMeta title={def.tabTitle} />
      <PageHero k={def.k} title={def.title} image={def.image || first.images?.[0]?.src} lede={decode(clip(first.html, 320))} />
      <section className="sec sec-paper sections"><SplitSections secs={secs.slice(1).filter((s) => !SKIP.test(s.heading))} /></section>
    </>
  );
}
