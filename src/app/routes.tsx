// Every address of the site and the page it shows. To add a page: write a component in src/pages and add a line here.
import { redirect, useRouteError, type RouteObject } from 'react-router';
import { Layout } from './Layout';
import * as db from '../data/content';
import Home from '../pages/Home';
import ClassicEpisodes from '../pages/ClassicEpisodes';
import Watch from '../pages/Watch';
import Explore from '../pages/Explore';
import Post from '../pages/Post';
import Animals from '../pages/Animals';
import Animal from '../pages/Animal';
import ProtectingTheWild from '../pages/ProtectingTheWild';
import Hosts from '../pages/Hosts';
import History from '../pages/History';
import Podcast from '../pages/Podcast';
import SectionsPage from '../pages/SectionsPage';
import Contact from '../pages/Contact';
import Quiz from '../pages/Quiz';
import Wrestle from '../pages/Wrestle';
import NotFound from '../pages/NotFound';

/** A story page first loads its long text (kept in separate files so the site starts fast). */
const postRoute = (type: 'article' | 'video' | 'podcast' | 'gallery'): RouteObject => ({
  path: `${type}/:slug`,
  element: <Post type={type} />,
  loader: async ({ params }) => { const p = db.post(type, params.slug || ''); return p ? db.postTexts(p) : null; },
});

function Broken() {
  const err = useRouteError() as Error;
  return (
    <section className="phero phero-flat" style={{ minHeight: '100vh' }}>
      <div className="wrap phero-copy"><p className="kicker">Something broke on this page</p><h1 className="mega mega-sm">That did not work</h1>
        <p className="hero-lede">{String((err && err.message) || err)}</p><div className="hero-cta"><a className="btn btn-primary" href="#/"><span>Back home</span></a></div></div>
    </section>
  );
}

export const routes: RouteObject[] = [{
  path: '/',
  element: <Layout />,
  hydrateFallbackElement: <></>,
  children: [{
    errorElement: <Broken />,
    children: [
      { index: true, element: <Home /> },
      { path: 'classic-episodes', element: <ClassicEpisodes /> },
      { path: 'classic-episodes/:slug', element: <Watch /> },
      { path: 'protecting-the-wild', element: <ProtectingTheWild /> },
      { path: 'animals', element: <Animals /> },
      { path: 'animals/:slug', element: <Animal /> },
      { path: 'explore', element: <Explore /> },
      postRoute('article'), postRoute('video'), postRoute('podcast'), postRoute('gallery'),
      { path: 'the-podcast', element: <Podcast /> },
      { path: 'meet-our-hosts', element: <Hosts /> },
      { path: 'history', element: <History /> },
      { path: 'awards-and-recognition', element: <SectionsPage page="awards" /> },
      { path: 'collaborators', element: <SectionsPage page="collaborators" /> },
      { path: 'contact', element: <Contact /> },
      { path: 'quiz', element: <Quiz /> },
      { path: 'quiz/:slug', element: <Quiz /> },
      { path: 'wrestle-the-anaconda', element: <Wrestle /> },
      { path: 'all-posts', loader: () => redirect('/explore') },
      { path: 'new-episodes', loader: () => redirect('/protecting-the-wild') },
      // old addresses that moved, then the 404 page
      { path: '*', element: <NotFound />, loader: ({ request }) => { const to = db.redirectFor(new URL(request.url).pathname); return to ? redirect(to) : null; } },
    ],
  }],
}];
