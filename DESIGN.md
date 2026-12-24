---
name: emil.krebs - the cut-up
description: A personal website made from cut and folded photographs of Kiel and Qingdao, in black and white, with colour only where something runs
colors:
  ground: "#000000"
  panel: "#181817"
  ink: "#f1f1ee"
  ink-soft: "#aeaea8"
  paper: "#f1f1ee"
  hairline: "rgb(241 241 238 / 26%)"
  signal: "#ff4530"
  orange: "#ff8a1f"
  reticle: "#22c55e"
typography:
  display:
    fontFamily: "Special Gothic Expanded One"
    fontWeight: 400
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Special Gothic, 400 to 700"
    fontSize: "1.125rem"
    lineHeight: 1.5
  code:
    fontFamily: "the system monospace"
    fontSize: "0.85em"
---

## Overview

A personal website made from cut and folded photographs of Kiel and Qingdao, in black and white, with colour only where something runs.

**One city per language.** Kiel is where Emil lives and what every English page shows; Qingdao belongs to the Chinese pages only. One exception: the Work section shows the TypeFox office in Kiel in every language, because a picture beside an employer says where it is. `src/app/lib/city.ts` says which language shows which city, `RootShell` writes it on `<html>` as `data-city`, and the CSS picks the sheets by it. The layout, the paper and the cuts' grammar are the same in both. Kiel is shown as a harbour city at night: lights, steel, brick and railings, never a nature postcard.

The two halves of the page, and neither appears without the other:

- **Exact:** black ground, one very wide typeface, one straight grid, no decoration.
- **By hand:** cuts that are never quite straight, sheets that lie a little crooked, a print with grain. It only ever happens to pictures, never to type, layout or controls.

**The rule of colour.** The world is black toner on white paper. Only what runs is in colour: the portrait on the television once a visitor points at it (or, on a touch screen, starts to scroll), the lights on the waterfront, and the products. This is why a screenshot is never tinted and a building in the collage never has a colour.

## Colors

Tokens live in `src/app/globals.css`. There is one dark world and no light variant; `color-scheme` is `dark`.

- **Ground** - the page, pure black, the same black as the night in the prints, so a picture has no edge.
- **Panel** - the one raised tone: plates behind transparent marks, code, alerts.
- **Ink, ink-soft** - text, and secondary text. Both hold 4.5:1 on ground and panel.
- **Paper** - the white of the sheets. `.on-paper` turns a whole field into paper and swaps the inks (Work, the footer).
- **Signal** - the site's red. Marks and focus rings only, never running text, never a surface at rest.
- **Orange** - a link's underline under the pointer, nowhere else. On paper it is darker (`#d95f00`), so the line stays visible.
- **Reticle** - the portrait's face-reticle and chip, nowhere else.

## Typography

- **Special Gothic Expanded One** is the poster: the name, headings, project names, and the address in Contact. It is very wide, so a heading has to be short; two lines at most at every width, checked on phones with the longest project names.
- **Special Gothic** is everything that is read, including navigation, labels and metadata.
- **Code** is the visitor's own monospace, for real code only.

Neither face has an italic, and the browser must not fake one (`font-synthesis: none`): emphasis is weight 600, upright, in both languages.

Rules: sentence case everywhere, no letterspaced capitals, no small label above a heading unless it is a date. No em dashes or en dashes in authored copy. No single word accented inside a headline. Running prose stops below 80 characters.

## The cut-up

`src/app/components/cut-up.tsx`, `television.tsx` and `waterfront.tsx`. `src/app/city/paper.css` styles the paper, the way it is put down, the television and the sheets; `landing.css` lays the landing page out of them.

- **The photocopier** (`art/collage.mjs`) prints the photographs: greyscale, hard contrast, a little grain. A city is printed the right way round: sunlit walls turn white, shade turns black, and the black page is its sky. One sheet is a negative, the campus building on Kiel's first screen: its walls go dark and its windows light up.
- **The scissors** (`art/cuts.mjs`) turn every piece, a list of points, into `src/app/city/cuts.css`: a white sheet with a slightly smaller print on it, so every piece has an uneven white edge. Cuts are straight facets, the way scissors cut. What both tools work on is in `art/cities`, one file per city: the crops, how each is printed, and the corners. A piece has the same name in every city, so a page asks for `city-road` and gets the one of its language. Only Kiel has a `tower`, which stands on /healthstack, a page without a Chinese version, and a `town`, the TypeFox office. To add or change a piece, do it there and run the script.
- **Everything lies flat.** No shadows, no torn edges, no tape, no paper texture. Depth is only which sheet is on top.
- **The first screen:** three sheets, a tall one behind the television, a path running away under the hand and buildings with their lights on at the right. In Kiel they are the tower block of the university, the quay with its railing and a brick building at the science park; in Qingdao the city under the Laoshan mountains, the walkway on the shore and the towers at dusk. In front of them the television standing on the letters of the name, and a hand on its dial. The name runs from margin to margin.
- **The dial is a real button.** It turns the television from Emil to the city (Kiel from the window of the TypeFox office, Qingdao at dusk) to VailNote and back. It says what is on in its accessible name. The other channels are fetched when a visitor goes near it.
- **What I do:** the waterfront at night in four pieces, one above each strength: Kiel's harbour, or Zhanqiao pier in Qingdao. The one picture of the city in colour, because the lights are on.
- **Work:** the view across the water on white paper, cut along its roofs, so the page itself is the sky. A tall tower rises between the heading and the text. It is the building in Kiel where TypeFox has its office, beside the text about TypeFox, on the Chinese page too (the section sets its own `data-city`): do not swap it for another one. The Chinese text names Kiel, because its readers will not know the building. The view out of that office is what the television shows on the English page.
- **The 404 page** is the television with "404" on it.

## The room

`src/app/components/folded-room.tsx`, `src/app/city/room.css`. The page ends inside the city: one photograph whose lines all run to one point (the promenade at night in Kiel, the stairs into the metro in Qingdao), folded in CSS 3D into a floor, two walls and a ceiling, with Contact on the back wall. It folds up while it scrolls into view and turns a few degrees towards the pointer. Without scroll-driven animation, without JavaScript and with reduced motion it is simply a room. The text on the back wall is flat, selectable text.

## The eyes

`src/app/components/watched.tsx`, `src/app/city/watched.css`, cut in `art/eyes.mjs`. Five eyes lie on VailNote's plate and look at the note field: you are being watched. Point at the card, or reach its link with the keyboard, and a second sheet with VailNote on it is laid over them; leave, and they come back one after the other. It is the product that covers them, so under the pointer the plate is the plain screenshot.

- **One eye, five times:** all of them are cut from a photograph from the 1860s in which a woman looks through a picture frame. The ones on the left are mirrored. The headline on the screenshot, "Share secrets that vanish.", and the note field stay free.
- **On a touch screen** the scroll lays the sheet down while the plate passes the middle of the screen. Where nothing could cover them (no scroll timelines, or reduced motion on a touch screen) there are no eyes.
- **English only.** The Chinese page shows a real city in China, and there the same picture would be a comment on it (see Overview). `watched` in `landing.tsx` names the language.
- Used nowhere else: not on the story's VailNote card, not on another product.

## Portrait

The real, unretouched photo of Emil, cut out with scissors and leaning out of the television: his head is in front of the set, the rest of him behind its glass, his folded arm on its lower edge like on a windowsill. It keeps the green face-reticle and the "Thinking..." chip: they say that there is a human behind the page. Do not remove or reshoot them. The reticle is decorative, static, and used nowhere else.

He is cut out like the hand, with an uneven white paper edge, and printed in black and white like it. Under the pointer, or with the dial in keyboard focus, he turns to colour in three held frames; on a touch screen, which cannot point, the first 6rem of scrolling turn him in the same three frames, and scrolling back up turns him back. A browser without scroll-driven animation shows him in colour from the start. The file itself is in colour, the print is a CSS filter. `art/collage.mjs` only scales and cuts, it never retouches. He stays in the television: never put him into the city. When the dial turns, he is gone from the set completely. He lives in Kiel; Qingdao is the picture of the Chinese pages, and no copy may suggest otherwise.

## Layout

Pictures of the city run to the edges of the window; everything that is read, and every product, keeps one generous margin: `--gutter` in `src/app/globals.css`, 7% of the window, never under 1.5rem, and growing on wide windows so the content stays within 100rem. Do not shrink it: text that close to the edge is hard to read. Every page uses the variable, the playground repeats its value. Twelve columns, everything left aligned; running prose keeps a reading measure.

- **Hero:** the picture, the name, then the claim on the left and the plain links with one button (Email) on the right. Fits the first viewport. No scroll cue.
- **What I do / Work:** see The cut-up. Four strengths, each naming concrete artifacts, no links except the Eclipse Langium Committer phrase, which links to its public election record.
- **Projects:** Prami and Healthstack lead with an eight-column plate and their text beside it, mirrored. The other six run in pairs of seven and five columns, the wider plate changing sides (`PAIRS` in `landing.tsx`). Nothing here is crooked, except the eyes on VailNote: the products are the exact half. Order: VailNote, Med Research MCP, WatchLock, BIPoC, Langium Showcase, This site; the Langium Showcase stays near the end and never leads. Healthstack carries a second link straight to `/playground/`. The list closes with one link into /story.
- **Contact:** one line of intent, then the address itself at display size. No form, no icon row.
- **Footer:** a strip of white paper. Name, place, copyright, every link, the resume, the photo credits.

## Pages

The site is one page plus the subpages it needs; nothing else gets a page without a reason. They are for reading: calm, generous, on the landing page's margin (`src/app/city/story.css` and `project.css`, which also has the legal pages). One rule for all of them: **what lies on paper is a date or a document, what is told stands on black, and only a product has colour.** Each gets one collage moment, at its head; the legal pages get none.

- **Imprint / Privacy:** markdown-rendered legal pages. "Back to home" on top, every heading beside its text. No collage, on purpose. The imprint ends with the photo credits.
- **/story (personal story):** a timeline page: H1, lead, thesis, a two-column contents list, then one era per chapter. The H1 stands on the city's horizon and a path along the water hangs down the left edge (the cobbled quay in Kiel, the shore in Qingdao); where its print ends the paper runs on as a blank strip, cut once per era, with the period written on it (it stays in view while the era is read). An era's events lie on a tab of the same strip. On phones the strip is off the page and only its tabs reach in, and the small early projects become a list. Project cards per era (see project-card below), a closing pull quote in plain large type. Compact card grids (3-across square plates) group relic-era projects; full cards carry 16:10 plates. Era placement rule: origin era + status badge ("Active"/"Preview"/"Concept") + the Today roll-call names everything alive. Customer work under NDA gets one sentence and no card: never a client, a product or an industry, never implied claims. Events render as an event-list (see below) inside the era they happened in, not as their own chapter, so a recurring event (Waterkant, every June since 2022) threads through the eras one edition at a time. The role tag uses conference-badge words and says exactly what happened: "Attendee" / "参会者" for attendance, never dressed up as participation, "Speaker" / "演讲者" only for a talk actually given. Rows carry no photo. An event earns its own detail page only once there is substance to put on it (a talk, a pitch, a concrete outcome).
- **/healthstack (product page):** the page that carries real product imagery, set in the same grammar as /med-research-mcp so the two project pages read as one family. Both pages share the shell, the head and its rows, the sections, the prose measure and the captioned plate from `components/project-layout.tsx` (`ProjectShell`, `ProjectHero`, `HeadLink`, `JumpRow`, `HeadMeta`, `PageSection`, `PROSE_MEASURE`, `Plate`), so neither can drift from the other. The head: the name as the single h1, and beside it the product's own mark standing in the city at the size of a building, the only colour on the first screen (`public/pictures/healthstack.svg`, the caduceus-and-heartbeat mark from the app's own icon, cropped to its content; it keeps its own blue gradient as a brand mark), the one status-label ("Preview - dev build") under the name, and the one-sentence lead shared with the landing card (`flagships` in `lib/i18n`), then the button "Try the language in your browser" into the language section, the jump row into the page's own sections, and the quiet closing row carrying the stack beside one link out (Playground, full screen). Then one document: an intro paragraph (the deck's line, "Protocols as code, biology as data, AI as your cortex", as body copy, never a headline), a Preview aside set exactly like the README's `[!IMPORTANT]` alert (panel block, bold label with a red mark) that states build state plainly: screenshots are real, a public preview is not hosted yet, no roadmaps, no dates, no promises; when a public preview exists, the aside names it. Then one h2 section per subject, set like the README's h2s: The language, Timeline, Protocol builder, Biomarker tracker, Trends, AI agents. Each capability section is a body paragraph (two carry an emphasis as bookends, Timeline and AI agents, inside the prose, never in a heading), its facts as a frameless list beside it (label over value), and a wide screenshot plate. Everything runs from edge to edge on one left margin, aligned with the plates: headings, facts, the Preview aside, the agent cards, the live playground and every screenshot (at full width the UI keeps a legible size). Only running prose stops at the shared prose measure, as on the record page. Screenshots are the real dev build, taken from the app at 16:10 (3200×2000, committed as 1920×1200 WebP) so they fill the plate uncropped, all in one app theme (Glassmorphism) so the page reads as one product, and render full color, unfiltered. A capability without a real shot yet carries the shared pending placeholder plate, never an empty frame. The language section carries the live editor: the playground embedded same-origin (see /playground below) opened on `type-system.bio`, captioned above like the record page's demo ("Live - .bio language server, running in this tab") with an "Open full screen" link at the caption row's far end: the language is shown running, not quoted, and there is no static excerpt block. It sits in the document, after its explanation, never directly under the head: the editor consumes the mouse wheel, so a reader scrolling past the head would be caught in it. The AI agents section closes the document the way the skill cards close the record page: four agent cards (Cortex, Evidence, BiomarkerAnalyst, ProtocolPlanner) in a 2×2 grid without boxes, the @-name in bold, the role as a footer line, then the Cortex chat screenshot. The Evidence card links to /med-research-mcp: Healthstack bundles med-research-mcp, so the link is a fact. The Healthstack card on the homepage opens this page until a public preview exists; when one does, the card may grow a live first-party preview.
- **/med-research-mcp (project record page):** the canonical share link for the project, in English and Chinese (`/zh/med-research-mcp/`). A record, not a platform: it renders the project's own README and agent skills, fetched at one commit by Next.js during every build (`src/app/lib/med-research-docs.ts`) and never committed. A change there goes live with the next deploy, started by hand when it should not wait. A build that cannot reach GitHub fails, so the live page is never empty or half-written. Only the demo recordings are committed, converted by hand (settings in `src/app/components/project-demo.tsx`). Document grammar, not platform grammar: everything runs from margin to margin on one left margin, the same as /healthstack: the back header, the head, the demo plate, the README's h2s, tables, code blocks and alert, and the skill cards. Only running prose (paragraphs, lists, quotes) stops at the shared prose measure (`PROSE_MEASURE`), left-aligned with everything else, so lines stay readable: the text aligns with the images. The demo plate keeps its full width: narrower, the recording's secondary text drops below comfortable legibility. Back header, then a head with the name as the single h1, the project's own mark before a picture where many lines become one (a railing in Kiel, a metro ceiling in Qingdao), and the one-sentence lead shared with the landing card, then an "Install" button to the README's install section (the run command lives only in the install section, where the client setup gives it context), then the README's own contents line lifted into the head as a jump row (its labels are the README's own, already localized; if the line cannot be parsed it stays in the body as a fallback), and a quiet closing row carrying the version and license beside the three links out (npm, GitHub, ModelScope); a demo plate that autoplays the recorded session; the README as one section, its h2s in display type so the long document scans as sections; three skill cards in one row; no provenance block (the commit pin is an implementation detail, not something a reader needs on the page; the repo links carry it). The demo runs on load: it is a recording of the tool working, which is the page's evidence (see Motion for the scoped exception). The page carries no DEMO/README wrapper labels: the README's own h2s are its sections, and the skills section is set in the same heading style, so the page reads as one document. The skill cards are cut sheets of white paper, because each is a document. The README renders GitHub-flavoured (GFM tables, the `[!IMPORTANT]` alert, raw HTML, GitHub heading slugs so `#install`, `#privacy` and `#medical-disclaimer` resolve, Chinese slugs on the zh page); the GitHub listing chrome (centered icon, title, tagline, badges, language line, demo block) is stripped, repo links are pinned to the fetched SHA, and no image from another host survives. Skill cards sit in one row of three (`md:grid-cols-3`, stacked on phones) and are native `details` elements: readable in place without JS, each with its own plain-markdown download (`/downloads/<slug>.md`, a static route handler: the upstream `SKILL.md` byte for byte, frontmatter included, so a client can use it as it is). Each card carries the project's skill mark as an `<img>` beside the slug in the title row, so it keeps its own colour instead of inheriting the ink: the mark is brand, not ornament, and an opened card spans the full row. The skill mark renders in the project's own teal on the page; `public/pictures/med-research-skills.svg` carries that colour, and the project mark in the head (`public/pictures/med-research-mcp.svg`) carries the same family. No third-party assets at all: not even the site analytics script runs on record pages (`components/analytics.tsx` is rendered per page, and record pages opt out). Fetched documents keep upstream typography, including em dashes: the no-dash rule governs authored copy, not documents quoted verbatim.
- **/playground (DSL playground):** a separate Vite static app that builds into `public/playground/` and ships with the site through the root build chain (`build:playground` runs before the Next export). Served same-origin and embedded on /healthstack as a first-party direct-load iframe, lazy-loaded, full color, no consent gate: the language server, the validator, the curated library and the interaction catalog run entirely in the visitor's browser, and no data leaves it (the grammar engine ships with the page). It is a tool, so it has no collage: black ground, the site's two faces (self-hosted in `playground/src/fonts/`), and syntax in the three printing inks the black and white site leaves out, cyan for keywords, magenta for values, yellow for strings, all above 4.5:1. The embed opens on `?sample=type-system`; the standalone page defaults to the same sample, with `basic-supplements`, `sleep-optimization` and `interaction-check` one click away. DSL sources are vendored from the biohacking-ide language package via `playground/sync-dsl.sh`; `playground/src/lang` and `playground/src/samples` are generated output, never edited by hand, re-synced with `npm --prefix playground run sync-dsl`.

## Localization

English is the default and fallback language at `/`. zh-CN variants of the landing page, the story and the med-research-mcp project page live at `/zh/`, `/zh/story/` and `/zh/med-research-mcp/`; all other pages remain English, and links from the Chinese pages to them fall back to the English pages (the footer keeps its English labels for the same reason, but its Story link follows the locale). Chinese text keeps the same type roles and layout; no Latin webfont carries Chinese, so zh renders through system CJK fallbacks (PingFang SC, Hiragino Sans GB, Noto Sans SC / CJK SC, Microsoft YaHei) listed right after the Latin webfont in the font stacks. A zh-scoped block in `globals.css` (`html:lang(zh)`) opens the line height to 1.75 for body and 1.2 for headlines, and sets headlines at weight 800 without tracking. The palette and the layout are the same in both locales; the city in the collage is not (see Overview). The poster face has no CJK glyphs, so Chinese headings render bold in the system face; the name stays Latin and stays in the poster face. Status labels are translated per locale ("Preview" / "预览", "Concept" / "概念"), while origins, product names, stack tags, and URLs stay verbatim in both locales. Type scale and spacing are otherwise unchanged for zh.

**Copy storage:** all localized UI copy (nav, hero, strengths, story link, projects, the testing notice, JSON-LD strings, footer, back header, story chrome) lives in `src/app/lib/i18n/{en,zh}.json` and is loaded through `src/app/lib/i18n`, which re-exports the typed bundles; English remains the reference locale. The story prose itself is one MDX file per locale (`src/app/content/story.mdx`, `story.zh.mdx`); the story components in `src/app/components/story.tsx` are bound per locale (`storyComponents.zh`) and passed to the localized MDX as its `components` prop. Chinese prose keeps each paragraph on one source line (a line break between two CJK characters renders as a stray space), and emphasis is set upright and bold in zh: CJK has no true italic. The shipped HTML carries no design-intent comments: this document is the home of the design intent.

**Auto-redirect:** a visitor whose primary browser language is Chinese (zh-*) and who lands on `/` is redirected client-side to `/zh/` (inline script in the English layout head, so it runs before first paint; it fires only on the landing route, never on subpages). Navigating within the site (a same-origin referrer) never triggers it: "Back to home" on an English page stays English. Nothing is stored: the site carries no cookies and no local storage, so the choice is decided fresh from the browser's current language on every visit, and "get me back to English" is not remembered.

**Language switcher:** a bordered tag in the nav (hairline border, ink-soft, hover ink) so it reads as an action distinct from nav links. On the Chinese pages (`/zh/`, `/zh/story/`) it is always visible, labeled EN, and returns to the English counterpart (`/zh/` to `/`, `/zh/story/` to `/story/`, where it sits at the right end of the back header). On the English pages it switches forward to zh (labeled 中文), but stays hidden by default: it only reveals itself (`data-zh-reader` on `<html>`, read by the `zh-reader:` variant) to a visitor whose browser's current primary language is Chinese, the same live check the auto-redirect uses.

## Components

- **link:** a 2px underline in the ink. On hover, or when the project it belongs to is hovered, the line turns orange and stays straight. It replaces arrows; links carry no arrow glyphs. `link-lead` is the bold link of a project, `link-lg` the address in Contact.
- **button:** a slip of paper, square, bold, lifted and slightly crooked on hover. Rare: Email on the first screen, the head of a project page, the testing notice.
- **project-card:** a plate and the words under or beside it. No box around them. Name, one sentence, the stack as a plain comma-separated line, the link naming its destination ("Open vailnote.com"), whose accessible name includes the project.
- **product plate:** 16:10 (square on compact cards), square corners. The project's own designed banner or mark where one exists (Prami, Healthstack, Med Research MCP, WatchLock, and for the Langium Showcase the icons langium.org gives the four editors named on the card), otherwise a real screenshot, or for a built thing a photograph of it, without its metadata. That is only the Air Monitor on /story: its display, cut out along the ragged window of its cardboard box, with the uneven white edge of the city's sheets, on the panel. It is made by hand, so it may look it; no other product is cut out. The banners stay; do not replace them with screenshots. Full colour, never tinted. The "This site" plate is a screenshot of the current hero and is retaken whenever the hero changes, together with `public/og/default.jpg`. The project page's share image, `public/og/med-research-mcp.jpg`, is its head without the buttons. All three exist once per language, the Chinese ones with `-zh` in their name.
- **status-label:** a small red square and a word in ink-soft, beside the name, only for a real state (Preview, Concept, Active). It never pulses.
- **event-list:** one line per event on the story's timeline: date, name, then place and role in ink-soft. Month precision. No photos, no logos.
- **placeholder plate:** a blank white sheet, "Screenshot pending" and the plate's name, until a real screenshot is supplied. The frame never lies.
- **dialog:** the testing notice and the WeChat card share `dialog.tsx`: focus moves in, stays in, Escape closes, focus returns. Each is a cut sheet of white paper.
- **crab-sprite:** the easter egg (`src/app/components/crab-sprite.tsx`), because Krebs is German for crab. The only pixel art left on the site, small, at the edge of the footer's paper. Inert until touched: hover blinks, a click waves, then the arrow keys walk it sideways; Escape or 20 idle seconds sit it down. `aria-hidden`, never in the tab order. Under reduced motion a click shows one still frame. Source and sheet contract: `art/README.md`.

## Motion

A collage is made by hand, so it moves by hand: in held frames, put down, nudged, nudged again and left alone. Never a glide, never a loop.

- **Once, on load:** the sheets of the first screen are laid down, the hand finds the dial, the television switches on. About two seconds. The name and the claim are there from the start.
- **Once, on arrival:** the four pieces of the waterfront are laid down, and the room folds up with the scroll.
- **In answer to the visitor:** the sheets shift a few pixels against each other with the pointer, the portrait turns to colour, the dial turns, VailNote covers the eyes, links and buttons react.

Nothing moves by itself after that. The demo recording on `/med-research-mcp` is the only thing that plays by itself, because it is that page's evidence. `prefers-reduced-motion` stops all of it, and without JavaScript the finished picture is simply there.

## Do's and Don'ts

Do:

- Keep every fact true: employer, projects, links, location.
- Take new pictures of a city from Emil's own photographs of it, put them through the same photocopier and scissors, and keep the credits in the imprint (`/imprint/#photo-credits`) true. Never publish an original: phone photographs carry the time, the place and the device, the scripts drop all of it.
- Keep the copy dry. The strangeness belongs to the picture, never to the text.

Don't:

- No purple, no gradients, no glass, no drop shadows, no glows.
- No colour in the city except the waterfront at night, no black and white on a product.
- No generated images, no fake torn paper, tape or halftone filters over type.
- No cards around content, no three-equal-card rows (the skill row on the record page is the one exception), no icon walls, no tag pills.
- No fake terminals, dashboards or chat windows.
- No numbered section prefixes, no letterspaced capitals, no arrow glyphs on links.
- No emoji, no stock portraits, no AI portraits.
- No collage moment on every section. A page gets one at its head, the landing page has four and the eyes on VailNote, legal pages have none.
