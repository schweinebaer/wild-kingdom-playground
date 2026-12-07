// Pieces the two TV sets share: the den on the Classic Episodes page and the living room on an episode page.
import { epFacts } from '../../../lib/youtube';
import type { Season } from '../../../data/content';

/** The year a season aired (the middle one of the years we know), 0 if we know none. */
export const seasonYear = (s: Season): number => {
  const y = s.episodes.map((e) => epFacts(e.yt).year).filter(Boolean).sort((a, b) => a! - b!) as number[];
  return y.length ? y[Math.floor(y.length / 2)] : 0;
};

/** Where the den's dial points for a year: 1963 at the lower left, 1988 at the lower right. */
export const yearAngle = (y: number) => -135 + ((Math.min(1988, Math.max(1963, y || 1986)) - 1963) / 25) * 270;

/** The rabbit-ear antenna that sits on top of both sets. */
export const EARS = '<svg viewBox="0 0 200 80" aria-hidden="true"><defs><linearGradient id="chrome" x1="0" x2="1"><stop offset="0" stop-color="#8d8d89"/><stop offset=".5" stop-color="#f4f4f0"/><stop offset="1" stop-color="#7f7f7b"/></linearGradient></defs><g stroke="url(#chrome)" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M96 66 26 8"/><path d="M104 66 176 3"/></g><circle cx="26" cy="8" r="3.4" fill="#d8d8d4"/><circle cx="176" cy="3" r="3.4" fill="#d8d8d4"/><path d="M70 80c0-14 13-20 30-20s30 6 30 20Z" fill="#1c130c"/><path d="M78 76c2-8 11-12 22-12" stroke="rgba(255,255,255,.22)" stroke-width="2" fill="none"/></svg>';

const YEARS = [1963, 1966, 1969, 1972, 1975, 1978, 1981, 1984, 1987];
/** The years around the den's dial (’63 … ’87). Goes inside <svg class="dial-ring" viewBox="0 0 100 100">. */
export const YearMarks = () => (
  <>{YEARS.map((y) => { const a = ((yearAngle(y) - 90) * Math.PI) / 180; return <text key={y} x={(50 + 41 * Math.cos(a)).toFixed(1)} y={(53 + 41 * Math.sin(a)).toFixed(1)}>’{String(y).slice(2)}</text>; })}</>
);

/** The channel numbers around the living room's dial (2 … 13). Goes inside <svg class="dial-ring" viewBox="0 0 100 100">. */
export const ChannelMarks = () => (
  <>{Array.from({ length: 12 }, (_, i) => { const a = ((i * 30 - 90) * Math.PI) / 180; return <text key={i} x={(50 + 42 * Math.cos(a)).toFixed(1)} y={(53 + 42 * Math.sin(a)).toFixed(1)}>{i + 2}</text>; })}</>
);
