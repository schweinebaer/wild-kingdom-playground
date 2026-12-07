# Wild Kingdom playground

> **Internal creative prototype.** A design playground for exploration and creative work only.
> It is not an official Mutual of Omaha website, and nothing here is final or approved.
> The notice at first visit and the small label on every page say the same. Please keep both.

A front-end-only take on wildkingdom.com for designers to play with in Figma Make: every page, the motion, the cursor tracks, the TV sets, the globe, the quiz and the anaconda game. There is no server, no database, no login and no tracking. All content is static files in this folder.

## Get it into Figma Make

| Route | Steps |
|---|---|
| **A. Clone** (if your Figma has it) | New Make file → below the prompt box choose **Clone repository** → paste this repository's HTTPS address → Clone. |
| **B. Folder upload** | On the repository page: **Code → Download ZIP** → unzip → in a new Make file drag the unzipped folder into the **Files** tab (or use the upload option below the prompt box). |

Make installs the packages and starts the preview by itself (`npm install`, then `npm run dev`). To share it with the team, publish from Make and choose the internal audience (people signed in to the company's Figma).

## Run it on a computer

```
npm install
npm run dev        # preview with live reload
npm run build      # the finished static site in dist/ (works from any folder on any web host)
```

Needs Node 18 or newer.

## What is where

| Path | What it is |
|---|---|
| `src/pages/` | One file per page (Home, ClassicEpisodes, Watch, Explore, Post, Animals, Animal, ProtectingTheWild, Hosts, History, Podcast, SectionsPage for Awards and Collaborators, Quiz, Wrestle, Contact, NotFound). |
| `src/components/` | The building blocks: `layout/` (header, menu, search, footer, prototype notice), `sections/` (parts of pages), `cards/`, `ui/` (icons, pictures, rails, players). |
| `src/styles/` | `index.css` wires everything up; `site/` holds the design, one file per part of the site (`01-tokens-and-reset.css` has the colors and fonts). Tailwind classes can be used next to it. |
| `src/motion/` | Everything that moves. `features/` has one file per effect (cursor tracks, TV sets, viewfinder, globe, quiz …). Markup switches effects on with attributes such as `data-reveal`. |
| `src/game/` | The anaconda game (3D scene, rules, narration timing). |
| `src/data/` | The content as JSON: stories, classic episodes, animals, quizzes. Edit these files to change content. |
| `src/app/` | Routes, page frame, page transitions, links. |
| `public/` | Pictures (ready-made in three sizes), the game's soundtrack, icons. |
| `guidelines/Guidelines.md` | The house rules Figma Make's assistant follows in this project. |

Addresses look like `…/#/animals/gray-wolf`. That is on purpose: the site then runs from any folder without server settings.

## What was left out (compared with the earlier private demo)

- The editor (CMS) and its database: content is static now.
- The password gate and the visit statistics. Nothing is recorded.
- The image server: pictures were resized once and are plain files.
- Forms (newsletter, contact, calendar sign-up) are demos. They check the input and say thanks; nothing is sent or stored.

## Third parties and content

See [THIRD-PARTY.md](THIRD-PARTY.md). In short: the only outside service the pages talk to is YouTube (video stills, and the player once someone presses play). No analytics, no fonts or scripts from other servers.
