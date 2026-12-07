// Small pieces most sections are made of.
import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { ytThumb } from '../../lib/youtube';
import { asset, fixHtml } from '../../lib/images';

export const Kicker = ({ children }: { children: ReactNode }) => <p className="kicker">{children}</p>;

/** The torn paper edge at the bottom of a section. `cls` names the color of the section that follows (torn-paper, torn-night, torn-orange, torn-forest). */
export const TornEdge = ({ cls = '' }: { cls?: string }) => <div className={`torn ${cls}`} aria-hidden="true"></div>;

/** A horizontal strip of cards that can be dragged, swiped or stepped through with the arrow buttons. */
export const Rail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="rail-wrap" data-rail="">
    <div className="rail" tabIndex={0} role="region" aria-label={label}>{children}</div>
    <div className="rail-nav"><button type="button" data-rail-prev="" aria-label="Scroll back"><Icon name="arrow" /></button><button type="button" data-rail-next="" aria-label="Scroll forward"><Icon name="arrow" /></button></div>
  </div>
);

/** Section heading: small kicker, big headline (use <em> for the serif accent word), optional link on the right. */
export const SecHead = ({ k, title, link }: { k: ReactNode; title: ReactNode; link?: [string, ReactNode] }) => (
  <div className="wrap sec-head">
    <div><Kicker>{k}</Kicker><h2 className="h-xl" data-split="">{title}</h2></div>
    {link ? <a className="link-arrow" href={link[0]}>{link[1]}<Icon name="arrow" /></a> : null}
  </div>
);

/** A YouTube video that only loads when someone presses play. */
export const Player = ({ yt, title, hd, vt = false, eager = false }: { yt: string; title: string; hd?: boolean; vt?: boolean; eager?: boolean }) => (
  <div className={`player${vt ? ' vt-hero' : ''}`} data-yt={yt} data-title={title}>
    <img src={asset(ytThumb(yt, hd))} alt="" {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />
    <button className="player-btn" type="button" aria-label={`Play ${title}`}><Icon name="play" /></button>
  </div>
);

/** Data for a piece of the motion layer, placed next to the markup it belongs to (read once when the page starts). */
export const JsonData = ({ value, ...attr }: { value: unknown } & Record<string, unknown>) => (
  <script type="application/json" {...attr} dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, '\\u003c') }} />
);

/** Formatted text that came from the old CMS as HTML. */
export const Rich = ({ html, cls = 'rich', ...rest }: { html: string; cls?: string } & Record<string, unknown>) => (
  <div className={cls} {...rest} dangerouslySetInnerHTML={{ __html: fixHtml(html) }} />
);

/** A band on the anaconda's own pages that leads to the game. */
export const WrestleCta = () => (
  <aside className="wrestle-cta"><div className="wrap"><p><b>Think you could hold on?</b> Step into Marlin’s boots and wrestle her yourself.</p><a className="btn btn-dark" href="/wrestle-the-anaconda" data-cursor="Dive in"><span>Play the game</span><Icon name="arrow" /></a></div></aside>
);
