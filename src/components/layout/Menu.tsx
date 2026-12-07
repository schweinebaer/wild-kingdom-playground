import { Icon } from '../ui/Icon';
import { asset, rs } from '../../lib/images';
import { MENU, WRESTLE_URL } from '../../data/site';

/** The full-screen menu (a native <dialog>). Hovering a link swaps the preview picture on the right. */
export function Menu() {
  return (
    <dialog className="menu" data-menu="" aria-label="Menu">
      <div className="menu-top">
        <img src={asset('/cdn/images/logos/wild-kingdom-stacked-white.svg')} width="129" height="40" alt="" loading="lazy" />
        <button className="hdr-btn" type="button" data-menu-close="" aria-label="Close menu"><Icon name="close" /><span>Close</span></button>
      </div>
      <div className="menu-body">
        <nav className="menu-links" aria-label="All pages">
          {MENU.map(([h, t, im], i) => <a key={h} href={h} data-menu-img={rs(im, 1200)} style={{ '--i': i } as any}><small>{String(i + 1).padStart(2, '0')}</small><span>{t}</span></a>)}
          <a className="menu-wrestle" href={WRESTLE_URL} data-menu-img={rs('/cdn/v3/images/history/slideshow/marlin-perkins-anaconda.webp', 1200)} style={{ '--i': MENU.length } as any}><small>Play</small><span>Wrestle the Anaconda</span></a>
        </nav>
        <div className="menu-side">
          <div className="menu-preview" data-menu-preview="" aria-hidden="true"><img src={rs(MENU[0][2], 1200)} alt="" loading="lazy" /></div>
          <div className="menu-more">
            <a href="/awards-and-recognition">Awards and Recognition</a><a href="/collaborators">Collaborators</a><a href="/contact">Contact</a>
            <a href="https://store.ideal-images.com/moo_wild_kingdom/shop/home" target="_blank" rel="noopener">Shop</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** The search overlay. Results are found in the browser, in the site's own content. */
export function SearchDialog() {
  return (
    <dialog className="search" data-search="" aria-label="Search">
      <form className="search-box" method="get" action="/explore" role="search">
        <Icon name="search" />
        <input type="search" name="q" placeholder="Search animals, episodes and stories" autoComplete="off" data-search-input="" aria-label="Search" />
        <button className="hdr-btn" type="button" data-search-close="" aria-label="Close search"><Icon name="close" /></button>
      </form>
      <div className="search-results" data-search-results="">
        <p className="search-hint">Try <button type="button" data-q="wolf">wolf</button> <button type="button" data-q="Marlin Perkins">Marlin Perkins</button> <button type="button" data-q="sea turtle">sea turtle</button> <button type="button" data-q="Season 1">Season 1</button></p>
      </div>
    </dialog>
  );
}
