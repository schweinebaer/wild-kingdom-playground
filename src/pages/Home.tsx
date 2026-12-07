import { PageMeta } from '../app/PageMeta';
import { HomeHero } from '../components/sections/home/HomeHero';
import { Band } from '../components/sections/home/Band';
import { SeriesSplit } from '../components/sections/home/SeriesSplit';
import { ClassicsTv } from '../components/sections/home/ClassicsTv';
import { EraTimeline } from '../components/sections/home/EraTimeline';
import { Fauna } from '../components/sections/home/Fauna';
import { Comebacks, comebackAnimals } from '../components/sections/home/Comebacks';
import { Stories } from '../components/sections/home/Stories';
import { PodcastTeaser, latestPodcasts } from '../components/sections/home/PodcastTeaser';
import { HostsStrip } from '../components/sections/home/HostsStrip';
import { QuizSection } from '../components/sections/QuizSection';
import { SITE } from '../data/site';
import * as db from '../data/content';

/** The home page, top to bottom. Each section is its own file in src/components/sections/home:
    move them around, take one out or add a new one here.
    The torn paper edge at the bottom of a section has the color of the section below it, so a section is told
    (torn="…") what follows when that can change. */
export default function Home() {
  const hasComebacks = comebackAnimals().length > 0, hasPodcast = latestPodcasts().length > 0;
  return (
    <>
      <PageMeta title={SITE.name} home cls="page-home" />
      <HomeHero />
      <Band />
      <SeriesSplit />
      <QuizSection quiz={db.featuredQuiz()} torn="torn-night" />
      <ClassicsTv />
      <EraTimeline />
      <Fauna torn={hasComebacks ? 'torn-forest' : 'torn-paper'} />
      <Comebacks />
      <Stories torn={hasPodcast ? 'torn-orange' : undefined} />
      <PodcastTeaser />
      <HostsStrip />
    </>
  );
}
