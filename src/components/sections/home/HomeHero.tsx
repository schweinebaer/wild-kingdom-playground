import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Kicker, TornEdge } from '../../ui/bits';
import { rs } from '../../../lib/images';
import { postUrl } from '../../../data/site';
import * as db from '../../../data/content';

/** The slides. k = small line above, t = headline (one entry per line), p = text, d = picture,
    fx / fy = which part of the picture stays in view when it is cropped (0 = left / top, 1 = right / bottom), tab = label of its tab. */
const SLIDES = [
  { k: 'New episodes · Weekends on NBC', t: ['Protecting', 'the Wild'], p: 'Join Peter Gros and Dr. Rae Wynn-Grant for hopeful, front-row stories of wildlife conservation you won’t find anywhere else.', href: '/protecting-the-wild', cta: 'Explore the series', d: '/cdn/v3/images/heroes/slide-1-desktop-ptw.jpg', fx: 0.8, fy: 0.3, tab: 'New series' },
  { k: 'Classic Wild Kingdom · Since 1963', t: ['Relive', 'the past'], p: 'Did you spend your Sunday nights with Marlin Perkins, Jim Fowler and Peter Gros? Watch full episodes of the iconic wildlife series.', href: '/classic-episodes', cta: 'Watch classic episodes', d: '/cdn/v3/images/heroes/history-hero-lg.jpg', fx: 0.5, fy: 0.1, tab: 'Classics' },
  { k: 'New · The Animal Hub', t: ['Meet the', 'animals'], p: 'From black bears to whale sharks: facts, conservation status and every Wild Kingdom story about the species you love.', href: '/animals', cta: 'Explore the Animal Hub', d: '/cdn/v3/images/social-section/background-desktop.jpg', fx: 0.8, fy: 0.6, tab: 'Animal Hub' },
];

/** The home page hero: three full-screen slides with tabs at the bottom that advance on their own.
    src/motion/features/home-hero.ts switches the slides and, on large screens, tears from one picture to the next
    on the <canvas> (WebGL). Without it the pictures simply cross-fade. */
export function HomeHero() {
  const latest = db.seriesClips()[0];
  return (
    <section className="hero" data-hero="">
      <div className="hero-media" data-hero-media="">
        {SLIDES.map((s, i) => (
          <picture key={s.d} className={`hero-pic${i === 0 ? ' is-on' : ''}`} data-hero-pic="" data-fy={s.fy} style={{ '--fy': `${s.fy * 100}%` } as any}>
            {/* phones get a tall crop of the same picture */}
            <source media="(max-width: 700px)" srcSet={rs(s.d, 640, { h: 1200, fx: s.fx })} />
            <Img src={s.d} widths={[1200, 2000]} sizes="100vw" alt="" eager={i === 0} />
          </picture>
        ))}
        <canvas className="hero-gl" data-hero-gl="" aria-hidden="true"></canvas>
      </div>
      <div className="hero-shade" aria-hidden="true"></div>
      <div className="wrap hero-copy">
        {SLIDES.map((s, i) => {
          const H = i ? 'h2' : 'h1';
          return (
            <div key={s.d} className={`hero-slide${i === 0 ? ' is-on' : ''}`} data-hero-slide="" inert={i ? true : undefined}>
              <Kicker>{s.k}</Kicker>
              <H className="mega">{s.t.map((line) => <span key={line} className="line"><span>{line}</span></span>)}</H>
              <p className="hero-lede">{s.p}</p>
              <div className="hero-cta">
                <a className="btn btn-primary" href={s.href} data-magnetic=""><span>{s.cta}</span><Icon name="arrow" /></a>
                {i === 0 && latest ? <a className="btn btn-ghost" href={postUrl(latest)}><Icon name="play" /><span>Latest clip</span></a> : null}
              </div>
            </div>
          );
        })}
      </div>
      <div className="wrap hero-tabs" role="tablist" aria-label="Featured">
        {SLIDES.map((s, i) => <button key={s.d} type="button" role="tab" aria-selected={i === 0} data-hero-tab=""><small>{String(i + 1).padStart(2, '0')}</small><span>{s.tab}</span><i></i></button>)}
      </div>
      <TornEdge cls="torn-orange" />
    </section>
  );
}
