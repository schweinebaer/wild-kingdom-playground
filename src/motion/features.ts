// Everything a page can have. Each function looks for its own markup and does nothing when it is not on the page.
import { initScrollEffects } from './features/scroll-effects';
import { initHomeHero } from './features/home-hero';
import { initMarquee } from './features/marquee';
import { initEra } from './features/era';
import { initTvTuner } from './features/tv-tuner';
import { initLivingRoom } from './features/living-room';
import { initDen } from './features/den';
import { initViewfinder } from './features/viewfinder';
import { initDuo } from './features/duo';
import { initGlobe } from './features/globe';
import { initFauna } from './features/fauna';
import { initRails } from './features/rails';
import { initLibrary } from './features/library';
import { initAnimalHub } from './features/animal-hub';
import { initGallery } from './features/gallery';
import { initTorch } from './features/torch';
import { initQuiz } from './features/quiz';
import { initForms } from './features/forms';
import { initMagnetic } from './features/magnetic';

export function initFeatures() {
  initScrollEffects();
  initHomeHero();
  initMarquee();
  initEra();
  initTvTuner();
  initLivingRoom();
  initDen();
  initViewfinder();
  initDuo();
  initGlobe();
  initFauna();
  initRails();
  initLibrary();
  initAnimalHub();
  initGallery();
  initTorch();
  initQuiz();
  initForms();
  initMagnetic();
}
