import { PageMeta } from '../app/PageMeta';
import { Icon } from '../components/ui/Icon';
import { Kicker } from '../components/ui/bits';
import { TrackSvg } from '../components/ui/TrackSvg';

const EYES = [[12, 22, 1], [78, 16, 0.8], [88, 58, 1.1], [24, 70, 0.9], [58, 82, 0.7], [46, 12, 0.6], [68, 40, 1]];
const PAWS = [[30, 44, -30], [36, 52, -22], [43, 58, -30], [50, 66, -20], [57, 71, -28]];

/** The 404 page: dark, with eyes in it. The pointer is a flashlight (src/motion/features/torch.ts). */
export default function NotFound() {
  return (
    <>
      <PageMeta title="Page not found" cls="page-dark" />
      <section className="phero phero-flat phero-404" data-torch="">
        <div className="torch-scene" aria-hidden="true">
          <span className="torch-404">404</span>
          {EYES.map(([x, y, sc], i) => <i key={i} className="eyes" style={{ left: `${x}%`, top: `${y}%`, '--s': sc, '--d': `${(i * 0.7).toFixed(1)}s` } as any}></i>)}
          {PAWS.map(([x, y, r], i) => <span key={i} className="torch-paw" style={{ left: `${x}%`, top: `${y}%`, rotate: `${r + 90}deg` }}><TrackSvg type="canid" /></span>)}
        </div>
        <div className="torch-dark" aria-hidden="true"></div>
        <div className="wrap phero-copy"><Kicker>404 · Off the trail</Kicker><h1 className="mega mega-sm">This page went<br />into hiding</h1><p className="hero-lede">Something is out there, though. Sweep your light around, then head back to camp.</p><div className="hero-cta"><a className="btn btn-primary" href="/"><span>Back home</span><Icon name="arrow" /></a><a className="btn btn-ghost" href="/animals"><span>Animal Hub</span></a></div></div>
      </section>
    </>
  );
}
