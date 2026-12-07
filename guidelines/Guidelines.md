# Guidelines for working on this project

This is an **internal creative prototype** of a Wild Kingdom website: a playground for designers. It is a front end only.

## Always

- Keep the prototype notice and the label on every page (`src/components/layout/PrototypeNotice.tsx`, wording in `src/data/site.ts` → `PROTOTYPE`). Never remove, hide or soften them.
- Keep it a static front end. Do not add a backend, a database, accounts, analytics, tracking, cookies banners, or calls to outside services. The only outside service is YouTube for videos.
- Add packages only from the public npm registry, and only when really needed. Do not load fonts, scripts or styles from other servers.
- Forms are demos: they may check input and show a thank-you. They never send or store anything.

## How the project is built

- React + TypeScript + Vite. Routes are in `src/app/routes.tsx`; one file per page in `src/pages/`; parts of pages in `src/components/sections/`.
- Styles: the site's own design is plain CSS in `src/styles/site/` (one file per part; tokens in `01-tokens-and-reset.css`). Tailwind utility classes are available and win over the site's CSS, so new work can use either. Brand names in Tailwind: `bg-orange`, `text-paper`, `bg-night`, `bg-forest`, `text-ink`, `font-serif`, `font-sans`.
- Content is JSON in `src/data/` and is read through `src/data/content.ts`. To change content, edit the JSON.
- Every page renders `<PageMeta title="…" cls="page-dark" track="bear" />` first: tab title, body classes (`page-dark` = light header text over a dark hero) and which animal's footprints the cursor leaves.

## Writing markup

- Links to other pages are plain: `<a href="/animals/gray-wolf">`. The app turns them into in-app navigation with the page transition. Links inside a page: `<a href="#journeys">`.
- Pictures from `public/media` or `public/cdn`: use `<Img src="/cdn/…jpg" sizes="…" />` (`src/components/ui/Img.tsx`) or `rs(src, width)` from `src/lib/images.ts`. They exist in three ready-made widths (320, 640, 1600). A new picture goes into `public/img/` and is used with `asset('/img/name.jpg')`.
- Icons: `<Icon name="arrow" />` (`src/components/ui/Icon.tsx`).
- Section pattern: `<section className="sec sec-paper">` (also `sec-night`, `sec-forest`), a `<SecHead>` on top, and `<TornEdge cls="torn-night" />` at the bottom naming the color of the next section.

## Motion: switched on by attributes

| In the markup | What happens | Code |
|---|---|---|
| `data-reveal=""` | Fades up when scrolled into view | `motion/features/scroll-effects.ts` |
| `data-split=""` on a headline | Lines rise one after another | same |
| `data-count="60"` | Number counts up | same |
| `data-parallax="-12"` | Drifts while scrolling (percent) | same |
| `<Rail label="…">` | Cards in a row: drag, throw, arrow buttons | `features/rails.ts` |
| `data-cursor="Watch"` | The cursor grows into a label over this element | `motion/cursor.ts` |
| `data-magnetic=""` on a button | Leans towards the pointer | `features/magnetic.ts` |
| `data-notrack=""` | No cursor footprints over this area | `motion/cursor.ts` |
| `class="card"` with `data-vt=""` on its picture | The picture grows into the next page's hero (`class="vt-hero"` there) | `motion/chrome.ts` |

Bigger pieces (home hero, TV sets, viewfinder, globe, quiz, 404 flashlight, the game) each have one file in `src/motion/features/` or `src/game/`, named in a comment at the top of the component they belong to.

To add a new effect: write `src/motion/features/my-effect.ts` exporting `initMyEffect()`, add it to `src/motion/features.ts`. Use `listen`, `nextFrame`, `wait`, `viewObserver` from `src/motion/core.ts` instead of the browser's own, so the effect stops when the page changes. Respect `reduce` (the visitor asked for less motion).

## Tone of the design

Bold, warm, a little playful: big Poppins headlines with one Instrument Serif italic accent, night green and paper backgrounds, orange as the signal color, torn paper edges between sections, real photography. Keep text readable and controls reachable by keyboard.
