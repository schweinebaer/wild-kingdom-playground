import type { ReactNode } from 'react';
import { Img } from '../ui/Img';
import { Kicker, TornEdge } from '../ui/bits';
import { HERO_SIZES } from '../../lib/images';

/** The hero at the top of the inner pages: kicker, big headline, optional picture behind, torn edge below.
    `cls`: phero-flat (no picture), phero-pod … `torn` names the color of the section that follows. */
export function PageHero({ k, title, lede, image, cls = '', torn = 'torn-paper', children }: { k: ReactNode; title: ReactNode; lede?: ReactNode; image?: string; cls?: string; torn?: string; children?: ReactNode }) {
  return (
    <section className={`phero ${cls}`}>
      {image ? <div className="phero-media"><Img src={image} alt="" sizes={HERO_SIZES} eager widths={[800, 1200, 2000]} /></div> : null}
      <div className="wrap phero-copy"><Kicker>{k}</Kicker><h1 className="mega mega-sm" data-split="">{title}</h1>{lede ? <p className="hero-lede">{lede}</p> : null}{children}</div>
      <TornEdge cls={torn} />
    </section>
  );
}
