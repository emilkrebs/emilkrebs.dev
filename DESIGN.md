---
name: emil.krebs - the fjord
description: A personal website set in the Kiel fjord, from the sky down to the seabed
colors:
  sky: "#dfe9e3"
  water: "#cfdfd7"
  deep: "#b4cbc1"
  shoal: "#dfeae4"
  sand: "#cbbb95"
  ink: "#0b2b32"
  ink-soft: "#36575a"
  glow: "#0a5c61"
  crab: "#b3241d"
  reticle: "#22c55e"
colors-dark:
  sky: "#0a2a31"
  water: "#08252c"
  deep: "#05181d"
  shoal: "#10363e"
  sand: "#1a3431"
  ink: "#dcebe2"
  ink-soft: "#93b4b0"
  glow: "#6ff0e0"
  crab: "#ff6b5e"
  reticle: "#22c55e"
typography:
  name:
    fontFamily: "Handjet, ELGR 1, 600"
    fontSize: "5.3125rem / 6.375rem / 8.5rem / 12.75rem / 15.9375rem"
    lineHeight: 1
  display:
    fontFamily: "Handjet, ELGR 2, 600"
    fontSize: "1.875rem to 6rem"
    lineHeight: 0.95
  body:
    fontFamily: "Averia Serif Libre, 400 and 700"
    fontSize: "1.125rem"
    lineHeight: 1.6
  code:
    fontFamily: "the system monospace"
    fontSize: "0.85em"
---

## Overview

**Creative North Star: "Meeresleuchten."** On late-summer nights the sea at Kiel glows blue wherever something moves through it: plankton that lights up when it is disturbed. It is a neon that exists in nature, which is the whole brief in one image: cyberpunk, nature, and the soft wrongness of a dream (owner request, 2026-12-23: minimal cyberpunk, dreamcore, nature, and a mix of them; it should fit Emil as a person and be unique).

The site is one place, top to bottom. The first screen is the fjord: sky, horizon, water. Everything after it is under water and gets deeper as the page scrolls. The footer is the seabed, and the crab lives there, because Krebs is German for crab. Dark scheme is a night of sea sparkle; light scheme is the same place in morning fog.

Two kinds of thing meet everywhere: the grid (pixels, Handjet, stepped corners) and the soft (water, reeds, Averia, fog). Neither appears without the other.

**One bold thing.** The live fjord is the memorable element. Everything else stays quiet: no cards, no frames where none are needed, no second effect competing with it.

**Anti-references (binding).** The first design: purple-blue gradients, gradient text, glassmorphism, a pulsing status dot, a bouncing avatar, emoji buttons, icon walls, tag pills. The usual cyberpunk: black with acid green, glitch text, scan lines, fake terminals. None of it.

## Colors

Tokens live in `src/app/globals.css`; the scene's ramps live in `src/app/lib/fjord/palette.ts` and must agree with them where a comment says so (`sky[0]` is `--color-sky`, `ground` is `--color-water`).

- **Sky** - the nav, and the top row of the scene, so the nav has no edge on the first screen.
- **Water to deep** - the page ground, one continuous vertical gradient over the whole page.
- **Shoal** - the one raised surface: plates behind transparent marks, code, alerts.
- **Sand** - the footer only.
- **Ink, ink-soft** - text, and secondary text. Both hold 4.5:1 on sky, water, deep and shoal in both schemes. Ink-soft is not used on sand.
- **Glow** - sea sparkle: the squiggle, status marks, focus rings, button hover.
- **Crab** - marks only (era buoys, alert marks), never text on deep or sand.
- **Reticle** `#22c55e` - the portrait's face-reticle and chip, nowhere else.

The picture is always petrol, never black, and never purple. The scheme follows `prefers-color-scheme`; there is no toggle. Product images keep their own colours.

## Typography

- **Handjet** is the machine: a typeface that builds each letter from a grid of elements. The name uses the coarse grid (`ELGR` 1), headings the fine one (`ELGR` 2). The name's sizes are multiples of 17 (its grid has 17 rows per em), so its cells land on whole pixels. Only for the name, headings, project names and the address in Contact.
- **Averia Serif Libre** is the dream: Dan Sayers made it by averaging all the fonts on his computer, so it is familiar and impossible to place. Everything that is read. Navigation, labels and metadata are Averia too, in ink-soft; there is no label face.
- **Code** is the visitor's own monospace, for real code only.

Rules: sentence case everywhere, no letterspaced capitals, no small label above a heading unless it is a date. No em dashes or en dashes in authored copy. No single word accented inside a headline. Running prose stops below 80 characters.

## The fjord

`src/app/components/fjord.tsx` mounts `src/app/lib/fjord/`: a WebGL 2 fragment shader with no library behind it, about 3 CSS pixels per scene pixel (2 on phones, 4 on very wide screens), 30 frames per second.

- **Only palette colours.** The shader dithers (8x8 Bayer) between neighbouring entries of fixed ramps and never blends freely.
- **The page is in the picture.** The name and the portrait are real HTML standing on the horizon; the scene measures them and mirrors them in the water. The h1 is selectable text and the page's largest paint.
- **The water reacts.** `water.ts` is a small height field. The cursor or a finger disturbs it, and the light follows how fast the surface moves, not where the cursor is. By day the same ripples read as foam. Over the copy, ripples are damped.
- **What stands there.** A forest, Kiel's portal crane, wind turbines with their red beacons, reeds in the colour of the page below, and one Strandkorb, the hooded wicker chair of this coast, standing in the sea with a laptop left open on the seat. It is the one thing that should not be there, and it is never explained in the copy.
- **One moment on load:** something swims past the name, once, and lights the reflection. After that only the water moves, and a fish turns over every five to ten seconds.
- **It gets out of the way.** It stops off screen and in hidden tabs, draws a single still frame under `prefers-reduced-motion`, and without WebGL the CSS backdrop (`.fjord-sky`) is the picture.

The 404 page is the same water with "404" on the horizon.

## Portrait

The real, unretouched photo of Emil, as a sign on two posts beside the name (on phones, on top of it). It is tinted towards the scene and shows its natural colour on hover. It keeps the green face-reticle and the "Thinking..." chip: owner decision, 2026-10-19, they say that there is a human behind the page. Do not propose removing or reshooting them. The reticle is decorative, static, and used nowhere else.

## Layout

A 76rem container with 1.25rem (phone) or 2rem side padding, twelve columns. Everything is left aligned.

- **Hero:** the horizon sits at half the viewport. Name and portrait stand on it; the claim and the plain links (GitHub, LinkedIn, Email) lie on the water in the lower left. Fits the first viewport. No scroll cue.
- **What I do / Work:** the heading in a four-column margin, the content in eight. Four strengths in two columns, each naming concrete artifacts, no links except the Eclipse Langium Committer phrase, which links to its public election record (owner decision, 2026-12-15).
- **Projects:** Prami and Healthstack lead with a seven-column plate and their text beside it, mirrored. The other six hang below in loose pairs, five columns each, never on one line (`DRIFT` in `landing.tsx`). Order: VailNote, Med Research MCP, WatchLock, BIPoC, Langium Showcase, This site; the Langium Showcase stays near the end and never leads (owner decision, 2026-11-23). Healthstack carries a second link straight to `/playground/`. The list closes with one link into /story.
- **Contact:** one line of intent, then the address itself at display size. No form, no icon row.
- **Footer:** the seabed. Name, place, copyright, every link, the resume.

## Pages

The site is one page plus the subpages it needs; nothing else gets a page without a reason.

- **Imprint / Privacy:** markdown-rendered legal pages. "Back to home" on top, max-width 3xl, plain markdown styles with squiggle links.
- **/story (personal story):** a timeline page: H1, lead, thesis, a two-column contents list, then one era per chapter (period, title) moored to a vertical squiggle with a crab-red buoy per era, project cards per era (see project-card / confidential-card below), a closing pull quote in plain large type. Compact card grids (3-across square plates) group relic-era projects; full cards carry 16:10 plates. Era placement rule: origin era + status badge ("Active"/"Preview"/"Concept") + the Today roll-call names everything alive. Customer work under NDA renders as confidential-card placeholders — never invented clients, never implied claims. Events render as an event-list (see below) inside the era they happened in, not as their own chapter, so a recurring event (Waterkant, every June since 2022) threads through the eras one edition at a time. The role tag uses conference-badge words and says exactly what happened: "Attendee" / "参会者" for attendance, never dressed up as participation, "Speaker" / "演讲者" only for a talk actually given. Rows carry no photo. An event earns its own detail page only once there is substance to put on it (a talk, a pitch, a concrete outcome).
- **/healthstack (product page):** the only platform page (a product's own page), and the one page that carries real product imagery, set in the same grammar as /med-research-mcp so the two project pages read as one family (owner request, 2026-11-27). Both pages share the shell, the head and its rows, the sections, the prose measure and the captioned plate from `components/project-layout.tsx` (`ProjectShell`, `ProjectHero`, `HeadLink`, `JumpRow`, `HeadMeta`, `PageSection`, `PROSE_MEASURE`, `Plate`), so neither can drift from the other. The head: the product's own mark beside the name as the single h1 (`public/pictures/healthstack.svg`, the caduceus-and-heartbeat mark from the app's own icon, cropped to its content; it keeps its own blue gradient as a brand mark, the same scoped exception as the med-research teal, with a lighter set of the same blues under `prefers-color-scheme: dark` so it holds on night water), the one status-label ("Preview - dev build") at the far end of the title row, and the one-sentence lead shared with the landing card (`flagships` in `lib/i18n`), then the button "Try the language in your browser" into the language section, the jump row into the page's own sections, and the quiet closing row carrying the stack beside one link out (Playground, full screen). Then one document: an intro paragraph (the deck's line, "Protocols as code, biology as data, AI as your cortex", now body copy, never a headline), a Preview aside set exactly like the README's `[!IMPORTANT]` alert (shoal block, bold label with a crab-red mark) that states build state plainly: screenshots are real, a public preview is not hosted yet, no roadmaps, no dates, no promises; when a public preview exists, the aside names it. Then one h2 section per subject, set like the README's h2s: The language, Timeline, Protocol builder, Biomarker tracker, Trends, AI agents. Each capability section is a body paragraph (two carry an italic accent as bookends, Timeline and AI agents, inside the prose, never in a heading), its facts as a frameless three-column list (label over value), and a wide screenshot plate. Everything runs the full 76rem measure on one left edge, aligned with the plates: headings, facts, the Preview aside, the agent cards, the live playground and every screenshot (at full width the UI keeps a legible size). Only running prose stops at the shared prose measure, as on the record page. Screenshots are the real dev build, taken from the app at 16:10 (3200×2000, committed as 1920×1200 WebP) so they fill the plate uncropped, all in one app theme (Glassmorphism) so the page reads as one product, and render full color, unfiltered. A capability without a real shot yet carries the shared pending placeholder plate, never an empty frame. The language section carries the live editor: the playground embedded same-origin (see /playground below) opened on `type-system.bio`, captioned above like the record page's demo ("Live - .bio language server, running in this tab") with an "Open full screen" link at the caption row's far end: the language is shown running, not quoted, and there is no static excerpt block. It sits in the document, after its explanation, never directly under the head: the editor consumes the mouse wheel, so a reader scrolling past the head would be caught in it. The AI agents section closes the document the way the skill cards close the record page: four agent cards (Cortex, Evidence, BiomarkerAnalyst, ProtocolPlanner) in a 2×2 grid, hairline outlines, the @-name in bold, the role as a footer line, then the Cortex chat screenshot. The Evidence card links to /med-research-mcp, because that is where its literature search comes from: Healthstack bundles med-research-mcp, so the link is a fact, not a cross-promotion. The Healthstack card on the homepage opens this page until a public preview exists; when one does, the card may grow a live first-party preview.
- **/med-research-mcp (project record page):** the canonical share link for the project, in English and Chinese (`/zh/med-research-mcp/`). A record, not a platform: it renders the project's own README and agent skills, vendored at a pinned commit by `scripts/sync-project.mjs` (`--check` in CI; a build never touches the network). Document grammar, not platform grammar: everything runs the full 76rem measure on one left edge, the same as /healthstack: the back header, the head, the demo plate, the README's h2s, tables, code blocks and alert, and the skill cards. Only running prose (paragraphs, lists, quotes) stops at the shared prose measure (`PROSE_MEASURE`, `max-w-4xl`), left-aligned with everything else, so lines stay readable; authored leads keep their 62ch measure. Owner decision, 2026-11-27: the text aligns with the images; an earlier centered `max-w-4xl` column set the document narrower than its plates and read as shrunk. The demo plate keeps its full width: narrower, the recording's secondary text drops below comfortable legibility. Back header, then a head with the project's own mark beside the name as the single h1 and the one-sentence lead shared with the landing card, then an "Install" button to the README's install section (the run command lives only in the install section, where the client setup gives it context), then the README's own contents line lifted into the head as a jump row (its labels are the vendored README's, already localized; if the line cannot be parsed it stays in the body as a fallback), and a quiet closing row carrying the version and license beside the three links out (npm, GitHub, ModelScope); a demo plate that autoplays the recorded session; the README as one section, its h2s in display type so the long document scans as sections; three skill cards in one row; no provenance block (the commit pin is an implementation detail, not something a reader needs on the page: `scripts/sync-project.mjs` and `meta.json` carry it). The demo runs on load: it is a recording of the tool working, which is the page's evidence, and gating it behind a press made the strongest asset on the page behave like an unpicked video (see Motion for the scoped exception). The page carries no DEMO/README wrapper labels: the README's own h2s are its sections, and the skills section is set in the same heading style, so the page reads as one document. The skill cards are hairline outlines, never filled plates. The README renders GitHub-flavoured (GFM tables, the `[!IMPORTANT]` alert, raw HTML, GitHub heading slugs so `#install`, `#privacy` and `#medical-disclaimer` resolve, Chinese slugs on the zh page); the GitHub listing chrome (centered icon, title, tagline, badges, language line, demo block) is stripped, repo links are pinned to the vendored SHA, and no image from another host survives. Skill cards sit in one row of three (`md:grid-cols-3`, stacked on phones) and are native `details` elements: readable in place without JS, each with its own plain-markdown download (`public/downloads/<slug>.md`: the upstream `SKILL.md` byte for byte, frontmatter included, so a client can use it as it is). Each card carries the project's skill mark as an `<img>` beside the slug in the title row, so it keeps its own colour instead of inheriting the ink: the mark is brand, not ornament, and an opened card spans the full row. The skill mark renders in the project's own teal on the page: a brand mark is identity, not ornament, so it keeps its colour, in the same spirit as the hero reticle's green. `public/pictures/med-research-skills.svg` carries that colour, and the project mark beside the h1 (`public/pictures/med-research-mcp.svg`) carries the same family. No third-party assets at all: not even the site analytics script runs on record pages (`components/analytics.tsx` is rendered per page, and record pages opt out). Vendored documents keep upstream typography, including em dashes: the no-dash rule governs authored copy, not documents quoted verbatim.
- **/playground (DSL playground):** a separate Vite static app that builds into `public/playground/` and ships with the site through the root build chain (`build:playground` runs before the Next export). Served same-origin and embedded on /healthstack as a first-party direct-load iframe, lazy-loaded, full color, no consent gate: the language server, the validator, the curated library and the interaction catalog run entirely in the visitor's browser, and no data leaves it (the grammar engine ships with the page). The embed opens on `?sample=type-system`; the standalone page defaults to the same sample, with `basic-supplements`, `sleep-optimization` and `interaction-check` one click away. DSL sources are vendored from the biohacking-ide language package via `playground/sync-dsl.sh`; `playground/src/lang` and `playground/src/samples` are generated output, never edited by hand, re-synced with `npm --prefix playground run sync-dsl`.

## Localization

English is the default and fallback language at `/`. zh-CN variants of the landing page, the story and the med-research-mcp project page live at `/zh/`, `/zh/story/` and `/zh/med-research-mcp/`; all other pages remain English, and links from the Chinese pages to them fall back to the English pages (the footer keeps its English labels for the same reason, but its Story link follows the locale). Chinese text keeps the same type roles and layout; no Latin webfont carries Chinese, so zh renders through system CJK fallbacks (PingFang SC, Hiragino Sans GB, Noto Sans SC / CJK SC, Microsoft YaHei) listed right after the Latin webfont in the font stacks. A zh-scoped block in `globals.css` (`html:lang(zh)`) adjusts two things: line height opens to 1.8 for body and 1.25 for headlines, and body tracking to 0.02em. The palette and the fjord are the same in both locales. Handjet has no CJK glyphs, so Chinese headings render bold in the system face; the name stays Latin and stays in Handjet. Status labels are translated per locale ("Preview" / "预览", "Concept" / "概念"), while origins, product names, stack tags, and URLs stay verbatim in both locales. Type scale and spacing are otherwise unchanged for zh.

**Copy storage:** all localized UI copy (nav, hero, strengths, story link, projects, consent and external notices, JSON-LD strings, footer, back header, story chrome) lives in `src/app/lib/i18n/{en,zh}.json` and is loaded through `src/app/lib/i18n`, which re-exports the typed bundles; English remains the reference locale. The story prose itself is one MDX file per locale (`src/app/content/story.mdx`, `story.zh.mdx`); the story components in `src/app/components/story.tsx` are bound per locale (`storyComponents.zh`) and passed to the localized MDX as its `components` prop. Chinese prose keeps each paragraph on one source line (a line break between two CJK characters renders as a stray space), and emphasis is set upright and bold in zh: CJK has no true italic. The design-intent HTML comments that were once embedded in both layouts' markup (THESIS/OWN-WORLD/STORY/...) were removed from the layouts on 2026-08-25 (user decision): this document, not the shipped HTML, is the home of the design intent.

**Auto-redirect:** a visitor whose primary browser language is Chinese (zh-*) and who lands on `/` is redirected client-side to `/zh/` (inline script in the English layout head, so it runs before first paint; it fires only on the landing route, never on subpages). Navigating within the site (a same-origin referrer) never triggers it — "Back to home" on an English page stays English. Nothing is stored: the site keeps no memory of a past choice, so a visitor whose browser still reports Chinese first is redirected again on their next fresh visit even after picking English once. This is a deliberate trade-off for carrying no client-side storage at all (see Localization > Copy storage: no cookies, no local storage, nothing to disclose or consent to) — the cost is that "get me back to English" isn't remembered, only ever decided fresh from the browser's current language.

### Chinese ornamental layer (retired)

The generated paper, cloud, meander, crackle and stone textures were a proposal tuned to the paper palette of the previous design (the Spec Sheet). They were retired with it on 2026-12-23. The tiles still sit unused in `src/app/zh-textures/`; the CSS that applied them is in the git history of `globals.css`.

**Language switcher:** a bordered tag in the nav (hairline border, ink-soft, hover ink) so it reads as an action distinct from nav links. On the Chinese pages (`/zh/`, `/zh/story/`) it is always visible, labeled EN, and returns to the English counterpart (`/zh/` to `/`, `/zh/story/` to `/story/`, where it sits at the right end of the back header) — a Chinese reader should always have a way back. On the English pages it switches forward to zh (labeled 中文), but stays hidden by default: showing it to every English visitor regardless of whether they read Chinese would read as noise, or confuse readers into thinking the page has a Chinese-only feature. It only reveals itself (`data-zh-reader` on `<html>`, read by the `zh-reader:` variant) to a visitor whose browser's current primary language is Chinese — the same, purely live check the auto-redirect above uses, so the switcher only ever appears to people who can use it.

## Components

- **squiggle:** the link. An underline drawn as a pixel wave: the squiggle an editor puts under code, and the water. It travels while the link, or the project it belongs to, is hovered. It replaces arrows; links carry no arrow glyphs. `squiggle-lg` is the same wave at double size for the address in Contact; `.mooring` is the same wave upright, for the story's timeline.
- **pixel-corners:** rounding the way a grid rounds, two steps per corner, as a clip path. On plates, buttons and alerts. A clipped element cannot show an outer focus ring, so buttons draw theirs inside.
- **button:** ink on water inverted, bold, glow on hover. Rare: the head of a project page and the two consent gates.
- **project-card:** a plate and the words under or beside it. No box around them. Name, one sentence, the stack as a plain comma-separated line, the link naming its destination ("Open vailnote.com"), whose accessible name includes the project.
- **product plate:** 16:10 (square on compact cards). The project's own designed banner or mark where one exists (Prami, Healthstack, Med Research MCP, WatchLock), otherwise a real screenshot. Owner decision, 2026-11-23: the banners stay, do not propose replacing them with screenshots. Full colour, never tinted. The "This site" plate is a screenshot of the current hero and is retaken whenever the hero changes, together with `public/og/default.jpg`.
- **consent-gated preview:** a third-party page loads only after a click. Until then its real screenshot stands in, blurred (the one sanctioned blur, owner decision, 2026-11-23), behind a small solid panel with the notice and the button.
- **confidential-card:** real NDA work. The plate is fog, a dithered checker, with one line saying why. No image, no link, the action line reads "Private". Never invented clients.
- **status-label:** a small glow square and a word in ink-soft, beside the name, only for a real state (Preview, Concept, Active). It never pulses.
- **event-list:** one line per event on the story's mooring line: date, name, then place and role in ink-soft, with a small hollow square. Month precision. No photos, no logos.
- **placeholder plate:** "Screenshot pending" and the plate's name, until a real screenshot is supplied. The frame never lies.
- **dialog:** the testing notice and the WeChat card share `use-modal.ts`: focus moves in, stays in, Escape closes, focus returns. Square, a 3px ink frame, on an opaque deep ground.
- **seabed:** `src/app/seabed/{day,night}.png`, eelgrass, stones and mussels, drawn by `art/seabed.mjs` and shown at 3x.
- **crab-sprite:** the easter egg (`src/app/components/crab-sprite.tsx`), 32x40 at 3x, so a crab pixel is a seabed pixel. Inert until touched: hover blinks, a click waves, then the arrow keys walk it sideways along the sand; Escape or 20 idle seconds sit it down. `aria-hidden`, never in the tab order. Under reduced motion a click shows one still frame. The favicon is its first frame (`art/favicon.mjs`). Source and sheet contract: `art/README.md`.

## Motion

Things move for one of two reasons: water moves, or someone did something. The fjord is the only thing that moves by itself, and the demo recording on `/med-research-mcp` the only thing that plays by itself, because it is that page's evidence. Everything else (squiggle, portrait, crab, buttons) answers the visitor. No entrance animations, no parallax, nothing floats. `prefers-reduced-motion` stops all of it.

## Do's and Don'ts

Do:

- Keep every fact true: employer, projects, links, location.
- Draw new ornament on the pixel grid, from things that exist on this coast.
- Keep the copy dry. The strangeness belongs to the picture, never to the text.

Don't:

- No purple, no pure black, no gradient text, no glass, no drop shadows, no glow effects made of blur. Light is dithered pixels.
- No cards around content, no three-equal-card rows (the skill row on the record page is the one exception), no icon walls, no tag pills.
- No fake terminals, dashboards or chat windows.
- No numbered section prefixes, no letterspaced capitals, no arrow glyphs on links.
- No emoji, no stock photos, no AI portraits.
- No second animated scene. If something new wants to move, the answer is no.
