// What we know about each classic episode's video: when it aired, how it is framed, whether YouTube still plays it.
// (src/data/episode-facts.json; air dates are from Wikipedia's episode list, 54 exact, the rest year only.)
import FACTS from '../data/episode-facts.json';
import { STAND_BY, asset } from './images';

type Facts = { date?: string; year?: number; off?: number; s?: number; e?: number; box?: number };
const F = FACTS as Record<string, Facts>;
export const epFacts = (yt: string): Facts => F[yt] || {};

export const ytThumb = (id: string, hd = false) => (F[id]?.off ? STAND_BY : `https://i.ytimg.com/vi/${id}/${hd ? 'maxresdefault' : 'hqdefault'}.jpg`);

/** A real frame from the middle of the film instead of the channel's designed thumbnail: on a period TV it looks like the broadcast.
    Most films are 4:3 inside a 16:9 file. maxres2 (16:9) fills a 4:3 screen as it is; sd2 and hq2 (4:3, with bars on all sides) need a 1.333 crop. */
export function ytFrame(id: string, hd = false, big = false): { src: string; scale: number } {
  const f = F[id] || {};
  if (f.off) return { src: asset(STAND_BY), scale: 1 };
  if (hd && big) return { src: `https://i.ytimg.com/vi/${id}/maxres2.jpg`, scale: f.box || 1.02 };
  return { src: `https://i.ytimg.com/vi/${id}/${hd ? 'sd2' : 'hq2'}.jpg`, scale: f.box || 1.3334 };
}

/** When it aired, as far as we know. With no date the page only claims a year. */
export function broadcast(e: { yt: string }) {
  const f = epFacts(e.yt), d = f.date ? new Date(`${f.date}T12:00:00Z`) : null;
  const part = (o: Intl.DateTimeFormatOptions) => d!.toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
  const nbc = d ? f.date! < '1971-09-01' : !!f.year && f.year <= 1971;
  const vague = f.year ? `${nbc ? 'A Sunday' : 'One night'} in ${f.year}` : 'One night in the 1980s';
  return {
    off: !!f.off, year: f.year || 0, label: f.year ? String(f.year) : '1980s', where: nbc ? 'NBC' : 'Your local station',
    day: d ? part({ weekday: 'long' }) : vague, date: d ? part({ month: 'long', day: 'numeric', year: 'numeric' }) : '',
    lead: d ? `${part({ weekday: 'long' })}, ${part({ month: 'long', day: 'numeric' })}` : vague.replace(/ \S+$/, ''),   // what stands above the year on the warming tube
    short: d ? part({ month: 'short', day: 'numeric', year: 'numeric' }) : '',
    bw: !!f.year && f.year < 1968,   // most homes still watched in black and white
    start: f.s || 0, end: f.e || 0, crop: f.box || 1.3334, vw: f.box ? f.box * 100 : 138.67, vh: f.box ? f.box * 100 : 104,   // nearly every video is a 4:3 picture inside a 16:9 file: crop the side bars, keep a touch of overscan
  };
}
