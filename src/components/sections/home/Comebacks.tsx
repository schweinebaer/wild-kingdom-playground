import { TornEdge, SecHead } from '../../ui/bits';
import { ComebackRow } from '../../cards/cards';
import * as db from '../../../data/content';
import type { Animal } from '../../../data/content';

/** The species shown in "Back from the brink", in this order (each needs a `comeback` entry in src/data/animals.json). */
const SPECIES = ['bald-eagle', 'california-condor', 'american-bison', 'whooping-crane', 'black-footed-ferret', 'grizzly-bear'];
export const comebackAnimals = () => SPECIES.map((slug) => db.animal(slug)).filter((a) => a && a.comeback) as Animal[];

/** "Back from the brink": one row per species with its lowest count and today's. The bars grow and the numbers
    climb when a row scrolls into view (src/motion/features/scroll-effects.ts, [data-cb]). */
export function Comebacks() {
  const comebacks = comebackAnimals();
  if (!comebacks.length) return null;
  return (
    <section className="sec sec-forest cb">
      <SecHead k="Protection works" title={<>Back from the <em>brink</em></>} link={['/animals', 'Meet all the animals']} />
      <div className="wrap"><p className="cb-intro" data-reveal="">Every one of these species was nearly lost. Each is still here because people decided to protect it. That is the story Wild Kingdom has told since 1963.</p></div>
      <div className="wrap cb-list">{comebacks.map((a) => <ComebackRow key={a.slug} a={a} />)}</div>
      <TornEdge cls="torn-paper" />
    </section>
  );
}
