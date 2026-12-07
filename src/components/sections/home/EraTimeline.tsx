import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Kicker } from '../../ui/bits';
import { clip } from '../../../lib/format';
import { timeline } from '../../../data/timeline';

const TILT = [-2.2, 1.6, -1.2, 2.4, -1.8, 1.2];   // each polaroid hangs a little differently

/** "Since 1963": about ten moments of the show's history as polaroids on a line.
    On desktop the page is pinned while the cards scroll sideways and the big year in the background follows;
    on touch screens the row swipes (src/motion/features/era.ts). The moments come from the History page's sections. */
export function EraTimeline() {
  const eras = timeline();
  const pick = eras.length > 9 ? eras.filter((_, i) => i % Math.ceil(eras.length / 9) === 0 || i === eras.length - 1).slice(0, 10) : eras;
  if (!pick.length) return null;
  return (
    <section className="sec sec-night era" data-era="">
      <div className="era-pin">
        <div className="wrap era-head">
          <div><Kicker>Since 1963</Kicker><h2 className="h-xl" data-split="">Sixty years of <em>adventure</em></h2></div>
          <a className="link-arrow" href="/history">The full history<Icon name="arrow" /></a>
        </div>
        <div className="era-year" aria-hidden="true" data-era-year="">{pick[0].year}</div>
        <div className="era-track" data-era-track="">
          {pick.map((e, i) => (
            <article key={e.year + e.title} className="era-card" data-year={e.year} style={{ '--r': `${TILT[i % 6]}deg` } as any}>
              {e.image ? <div className="polaroid"><Img src={e.image} alt="" widths={[480, 800]} sizes="(min-width: 800px) 30vw, 70vw" /><span>{e.year}</span></div> : null}
              <h3>{e.title}</h3><p>{clip(e.html, 170)}</p>
            </article>
          ))}
          <a className="era-card era-end" href="/history"><span>See all<br />{eras.length} moments</span><Icon name="arrow" /></a>
        </div>
        <div className="era-bar" aria-hidden="true"><i data-era-bar=""></i></div>
      </div>
    </section>
  );
}
