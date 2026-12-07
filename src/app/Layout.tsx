import { Outlet, useLocation } from 'react-router';
import { Header } from '../components/layout/Header';
import { Menu, SearchDialog } from '../components/layout/Menu';
import { Footer } from '../components/layout/Footer';
import { PrototypeNotice } from '../components/layout/PrototypeNotice';
import { PageMotion } from './PageMotion';

/** A new page (and a fresh start of its motion) for every address. On the Explore page the "page" number alone does not count:
    "More stories" adds to the list that is already there. */
export function pageKey(loc: { pathname: string; search: string }) {
  const q = new URLSearchParams(loc.search); q.delete('page');
  return loc.pathname + '?' + q;
}

/** The frame around every page: header, menu, search, the page itself, footer, the prototype notice and the custom cursor. */
export function Layout() {
  const loc = useLocation();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header path={loc.pathname} />
      <Menu />
      <SearchDialog />
      <main id="main" key={pageKey(loc)}>
        <Outlet />
        <PageMotion />
      </main>
      <Footer />
      <PrototypeNotice />
      <div className="cursor" data-cursor-el="" aria-hidden="true"><i></i><span></span></div>
    </>
  );
}
