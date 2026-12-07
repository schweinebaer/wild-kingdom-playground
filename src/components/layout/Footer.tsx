import { Icon } from '../ui/Icon';
import { TornEdge } from '../ui/bits';
import { asset } from '../../lib/images';
import { SITE, WRESTLE_URL } from '../../data/site';

export function Footer() {
  return (
    <footer className="ftr">
      <section className="ftr-cta" data-paws="">
        <div className="wrap ftr-cta-in">
          <div>
            <p className="kicker">Become a Wild Kingdom insider</p>
            <h2 className="h-xl">Stories from the wild,<br /><em>straight to your inbox</em></h2>
          </div>
          {/* A demo form: it validates the address and says thanks. Nothing is sent or stored. */}
          <form className="news" data-news="" noValidate>
            <label className="sr" htmlFor="news-email">Email address</label>
            <input id="news-email" type="email" name="email" placeholder="Email address" required autoComplete="email" />
            <button className="btn btn-dark" type="submit"><span>Subscribe</span><Icon name="arrow" /></button>
            <p className="news-msg" data-news-msg="" role="status"></p>
          </form>
        </div>
        <TornEdge cls="torn-night" />
      </section>
      <div className="ftr-main">
        <div className="wrap ftr-grid">
          <div className="ftr-brand">
            <img src={asset('/cdn/images/logos/wild-kingdom-stacked-white.svg')} width="258" height="80" alt={SITE.name} loading="lazy" />
            <p>Inspiring audiences to protect wildlife and their habitats since 1963, so there will always be a wild kingdom.</p>
            <div className="ftr-social">{SITE.social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener">{n}</a>)}</div>
          </div>
          <nav aria-label="Shows"><h3>Shows</h3><a href="/protecting-the-wild">Protecting the Wild</a><a href="/classic-episodes">Classic Wild Kingdom</a><a href="/the-podcast">Podcast</a></nav>
          <nav aria-label="Explore"><h3>Explore</h3><a href="/animals">Animal Hub</a><a href="/explore">Stories and videos</a><a href="/explore?type=article">Articles</a><a href="/explore?type=video">Videos</a><a href={WRESTLE_URL}>Wrestle the anaconda</a></nav>
          <nav aria-label="About"><h3>About</h3><a href="/meet-our-hosts">Meet Our Hosts</a><a href="/history">History</a><a href="/awards-and-recognition">Awards and Recognition</a><a href="/collaborators">Collaborators</a><a href="/contact">Contact Us</a></nav>
        </div>
        <div className="ftr-word" aria-hidden="true"><span>Protection is in our nature</span></div>
        <div className="wrap ftr-legal">
          <a className="ftr-moo" href="https://www.mutualofomaha.com/" target="_blank" rel="noopener"><img src={asset('/cdn/v3/logos/pyk-reversed.svg')} width="163" height="40" alt="Mutual of Omaha" loading="lazy" /></a>
          <p>© {new Date().getFullYear()} Mutual of Omaha Insurance Company. All rights reserved.</p>
          <p className="ftr-links"><a href="https://www.mutualofomaha.com/wild-kingdom/terms">Terms of Use</a><a href="https://www.mutualofomaha.com/legal-services">Privacy Policy</a><a href="https://www.mutualofomaha.com/wild-kingdom/accessibility">Accessibility</a></p>
        </div>
      </div>
    </footer>
  );
}
