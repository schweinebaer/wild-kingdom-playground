import { Icon } from '../ui/Icon';
import { asset } from '../../lib/images';
import { NAV, SITE, WRESTLE_URL } from '../../data/site';

/** The one button in the header that is not like the others: an anaconda keeps circling it. It leads to the game. */
function WrestleButton({ path }: { path: string }) {
  return (
    <a className="hdr-wrestle" href={WRESTLE_URL} aria-current={path === WRESTLE_URL ? 'page' : undefined} data-cursor="Dive in" data-wrestle-link="" aria-label="Wrestle the anaconda: play the game">
      <svg className="hdr-wrestle-snake" aria-hidden="true">{['tail', 'body', 'spots', 'head'].map((c) => <rect key={c} className={`s-${c}`} x="2.5" y="2.5" width="100%" height="100%" rx="27" pathLength="100" />)}</svg>
      <svg className="hdr-wrestle-ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 20.500c7 .600 12.500-1 12.500-4.200 0-4.300-12-2.300-12-7C6.500 6 10 4.300 14.500 4.600" /><circle cx="17.300" cy="5" r="2" fill="currentColor" stroke="none" /><path d="M19.300 5h2.700m0 0 1-1m-1 1 1 1" strokeWidth="1.300" /></svg>
      <span className="hdr-wrestle-txt">Wrestle<span> the anaconda</span></span>
    </a>
  );
}

export function Header({ path }: { path: string }) {
  return (
    <header className="hdr" data-hdr="">
      <a className="hdr-logo" href="/" aria-label={`${SITE.name}, home`}><img src={asset('/cdn/images/wild-kingdom-logo.svg')} width="584" height="59" alt="" /></a>
      <nav className="hdr-nav" aria-label="Main">
        {NAV.map(([h, t]) => <a key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined}>{t}{h === '/animals' ? <sup>New</sup> : null}</a>)}
      </nav>
      <div className="hdr-tools">
        <WrestleButton path={path} />
        <button className="hdr-btn" type="button" data-search-open="" aria-label="Search"><Icon name="search" /><kbd>/</kbd></button>
        <button className="hdr-btn hdr-menu" type="button" data-menu-open="" aria-label="Open menu"><Icon name="menu" /><span>Menu</span></button>
      </div>
    </header>
  );
}
