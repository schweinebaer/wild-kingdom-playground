# Third parties and content

## Code (all installed from the public npm registry, nothing else)

| Package | Used for | License |
|---|---|---|
| react, react-dom | The pages | MIT |
| react-router | Moving between pages | MIT |
| vite, @vitejs/plugin-react | Preview and build | MIT |
| tailwindcss, @tailwindcss/vite | Utility classes next to the site's own styles | MIT |
| typescript | Types (not needed to build) | Apache-2.0 |
| gsap (with ScrollTrigger and SplitText) | Scroll and text animation | GSAP standard "no charge" license (gsap.com/standard-license) |
| lenis | Smooth scrolling on desktop | MIT |
| three | The 3D scene of the anaconda game | MIT |

Fonts are part of this folder (`src/assets/fonts`): Poppins and Instrument Serif, both under the SIL Open Font License 1.1.

## What the pages contact while running

| Service | When | Why |
|---|---|---|
| YouTube stills (`i.ytimg.com`) | When a page shows a video or classic episode | The preview pictures of the videos |
| YouTube player (`youtube-nocookie.com`) | Only after someone presses play or turns a TV set on | The videos themselves |

Nothing else: no analytics, no tag manager, no fonts, scripts or styles from other servers. Nothing a visitor types is sent anywhere.

## Content

| Content | Source | Note |
|---|---|---|
| Stories, episode lists, page texts, article pictures | Mutual of Omaha's own Wild Kingdom sites | Internal exploration only |
| Logos and brand art | Mutual of Omaha | Internal exploration only |
| Animal Hub photos | Wikimedia Commons | Credit per animal in `src/data/animals.json` (`credit`) and on each animal page |
| Animal facts | Written for the demo | Not reviewed by the Wild Kingdom team |
| Game soundtrack (`public/audio/wrestle-1968.mp3`) | Sound of the YouTube clip "Marlin Perkins Wrestles an Anaconda" (1968) | Fine for an internal prototype; anything public needs the original master |
| Globe land dots | Natural Earth | Public domain |
