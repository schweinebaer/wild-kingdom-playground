import { PageMeta } from '../app/PageMeta';
import { PageHero } from '../components/sections/PageHero';
import { Rich } from '../components/ui/bits';
import { asset } from '../lib/images';
import * as db from '../data/content';

/** Meet the hosts: one block per host, picture and text alternating sides. The texts come from src/data/pages.json ("meet_our_hosts").
    Each block has an id (#peter-gros, #dr-rae-wynn-grant …) that other pages link to.
    Pictures unfold and texts fade up as they scroll in (data-reveal), names rise line by line (data-split): src/motion/features/scroll-effects.ts. */
export default function Hosts() {
  // section headings look like "Peter Gros1985-now": the name, then the years on the show
  const people = db.pageSections('meet_our_hosts').map((s) => {
    const m = /^(.+?)(\d{4})-(.+)$/.exec(s.heading);
    return m ? { name: m[1].trim(), years: `${m[2]} to ${m[3]}`, html: s.html, im: s.images[0] } : null;
  }).filter(Boolean) as { name: string; years: string; html: string; im?: { src: string } }[];
  return (
    <>
      <PageMeta title="Meet the Hosts of Wild Kingdom" />
      <PageHero k="Your guides to the wild" title={<>Meet the<br />hosts</>} image="/cdn/v3/images/promos/ptw-1-large.webp"
        lede="Marlin Perkins and Jim Fowler first introduced viewers to the hidden wonders of the natural world. Today, Peter Gros and Dr. Rae Wynn-Grant continue that legacy." />
      <section className="sec sec-paper people">
        {people.map((p, i) => {
          const id = p.name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
          return (
            <article key={id} className={`wrap person${i % 2 ? ' is-flip' : ''}`} id={id}>
              <div className="person-pic" data-reveal="clip">{p.im ? <img src={asset(p.im.src)} width="370" height="370" alt={p.name} loading="lazy" /> : null}<span className="person-years">{p.years}</span></div>
              <div className="person-copy"><h2 className="h-xl" data-split="">{p.name}</h2><Rich html={p.html} data-reveal="" /></div>
            </article>
          );
        })}
      </section>
    </>
  );
}
