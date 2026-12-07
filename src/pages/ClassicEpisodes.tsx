import { PageMeta } from '../app/PageMeta';
import { Den, type Channel } from '../components/sections/classics/Den';
import { Guide } from '../components/sections/classics/Guide';
import { seasonYear } from '../components/sections/classics/parts';
import { epFacts, ytFrame, broadcast } from '../lib/youtube';
import * as db from '../data/content';

/** Classic Episodes: the den with the set already on, then the TV guide with every season. */
export default function ClassicEpisodes() {
  const seasons = db.seasons();
  const total = db.episodes().length;
  const live = db.episodes().filter((e) => !epFacts(e.yt).off).length;
  // what the den's dial can tune to: every season except the recent specials, with the episodes that can be watched
  const chans: Channel[] = seasons.filter((s) => s.name !== 'Specials').map((s) => ({
    n: s.name, y: seasonYear(s), c: s.episodes.length,
    e: s.episodes.filter((e) => !epFacts(e.yt).off).map((e) => { const f = ytFrame(e.yt, e.ytHd, true), b = broadcast(e); return [e.slug, e.title, e.ep, f.src, f.scale, b.date ? `${b.day}, ${b.date}` : b.day, b.where]; }),
  }));
  return (
    <>
      <PageMeta title="Watch Classic Wild Kingdom Episodes" cls="page-dark page-den" />
      <Den chans={chans} total={total} seasons={seasons.length} first={seasons[0].episodes[0]} />
      <Guide seasons={seasons} total={total} live={live} />
    </>
  );
}
