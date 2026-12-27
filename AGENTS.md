<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project notes for AI assistants

Portfolio + academy for Idayat Ibrahim (AI video creator). Next.js App Router, JS only, Supabase data, Motion (`motion/react`) for UI animation.

## Public site (Nov 2026 redesign)

Three pages share one layout: a fixed intro panel on the left and an image-led stream of work on the right. `/` is the work; `/services` and `/about` open the stream with their own section, then carry every project. Contact closes every stream; `/contact` and `/work` redirect to the homepage (`next.config.mjs`).

| File | Owns |
| --- | --- |
| `lib/content/home.js` | Homepage words: title, headline, subhead, services list, testimonials, how many projects get big case-study frames. Edit copy here. |
| `lib/data/portfolio-page.js` | Shared loader for `/`, `/services`, `/about`: published work + site settings, projects mapped to `{ id, slug, name, client, poster, ratio, orientation, href, preview }`. |
| `app/page.js`, `app/services/page.js`, `app/about/page.js` | Render `HomePortfolio` with `page` set to `work`, `services` or `about`. |
| `Components/home/HomePortfolio.jsx` + `home.css` | Panel (intro, hatched divider, testimonial carousel) and stream (case cards, services, shot tiles, about, contact + "Send a brief" sheet), progressive edge blur. |
| `Components/home/BookButton.jsx` | "Book a call" button: 3-arrow track + canvas particles on hover. |
| `Components/site/TopBar.jsx` + `kit.css` | Shared top bar (avatar, letter-roll name; links shown from 810px, on their own row in the homepage panel; below that a menu sheet portalled to body) and design tokens. |
| `Components/PublicHeader.jsx` / `PublicFooter.jsx` | Every other public page: TopBar + `site/site-language.css` (scoped to `body:has(.sl-nav)`, so admin and the student area are untouched) + scroll reveal. |
| `lib/video-aspect.js` | Works out a video's real shape (upload metadata, Drive thumbnail, YouTube letterbox, `/shorts/`), admin orientation is the fallback. |

Academy selling path: `lib/content/academy.js` owns the academy page words (reviews stay hidden until `REVIEWS` has real ones); price, lesson counts and lengths always come from the published course. Every Enroll button goes to `/checkout/<course id>`, where a signed-out buyer's account is opened by `app/api/checkout/account` (paid courses only) and the email is confirmed after payment through `/auth/confirm-email`.

The academy is a dark screening room in the brand's own colour and type: black, brand green `#174c38` for buttons and surfaces with white text on it, and `#6fcba5`, a light tint of the same green, wherever green has to be read as text on black. Geist, Kantumruy Pro labels, Inter 600 buttons.

- `/academy`: `app/academy/academy.module.css`, with 1rem = 1px of a 1440 design (set on `html:has(.page)`, that page only). Words for it are in `lib/content/academy-screen.js`; facts, reasons and answers in `lib/content/academy.js`. `Components/screen/ScreenMotion.jsx` runs all GSAP + Lenis movement through `data-m` attributes.
- One heading size for every section (`--h2`), buttons are `Components/screen/PressButton.jsx` (3D, no arrows; `.button` gets the same look from `screen-theme.css`). Use `useStill()` from `lib/motion/still.js`, not motion's `useReducedMotion`, or the first render won't match the server.
- Films show footage, never cover art: `LoopFilm` plays the video and uses a frame from it while it loads. `FILM_LINKS` in `academy-screen.js` takes pasted youtube links (Fadel-rahman, instructor). The hero student number is counted live from active enrolments; the other two laurels are the owner's own figures in `LAURELS`.
- Reading text on black is wrapped in `Components/screen/Read.jsx`; `ScreenMotion` lights it line by line on scroll. Not for text on green or over footage (the resting grey fails contrast there).
- `BothFilms` in `app/academy/page.js` puts a 16:9 project behind a section on computers and a 9:16 one on phones, chosen from the published portfolio by shape and title, never the same film twice.
- `FILM_CLIPS` (same file) maps a youtube id to our own clean copy in `public/films`, used by every background loop on the academy page, the hero and last section included.
- `ClientFilms` holds its own heading: client names open on the left, their films sit in a deck on the right and only the front one plays. Under `SCREEN.clients` ("The person teaching you…"), not to be confused with the portrait section (`INSTRUCTOR`).
- The bookcase and price slab share `app/academy/shelf.module.css`; the certificate you type on has `certificate.module.css`.
- Courses, checkout, sign-in, payment and certificate pages: `<PublicHeader screen />`, which brings `Components/screen/screen-theme.css`.
- `/courses/<slug>` (`page.js` + `course.module.css`) wears the academy page's room and adds only its layout: buy block beside the cover, then sections on the left with a sticky offer on the right. Its written copy (`REASONS`, `FAQS`…) shows only when every module matches `MODULE_COPY`; other courses use their own admin fields. `readDescription()` in `lib/course-format.js` turns the plain-text description into headings and lists. `Components/CourseOverview.jsx` is now only the admin preview.
- `Components/site/SiteLoader.jsx` is the count-to-100 screen on every page except admin. Animations that open a page should start through `whenRevealed()` in `lib/motion/loader.js`.
- `Components/site/StackOpening.jsx` is the scene between the count and the page on `/` and `/academy`: stills fall into a stack, the middle one opens into `target`. It registers itself with `registerOpening()`; without it (or with reduced motion, a section link, a missing still, or a second visit to the page without a reload) the loader does its plain wipe.
- Accessibility is checked to WCAG 2.2 AA. Keep: `#6fcba5` (not `#174c38`) for green text on black; the overlays on footage dark enough for white text over a white frame; `FilmSwitch`, the pause switch that only shows on keyboard focus (the owner wants it out of sight, wcag 2.2.2 wants it there); the 1.2px cap on the root size, which is what lets browser zoom double the text.
- `PressButton` takes `swap`, the words it rolls to on hover (decorative, hidden from screen readers). Laurel digits are reels in `Laurels.jsx`; they spin when the page opens and again on hover.
- `HOME_CLIPS` in `lib/content/home.js` gives a homepage card our own silent clip from `public/films` (webm + mp4) instead of the youtube preview.
- `Components/PublicFooter.jsx` + `Components/site/site-foot.css` is the only footer: `screen` for the black academy version, otherwise white with a book-a-call line. The homepage, services and about pages end in their contact section instead.
- Browser tab icon: `public/favicon.ico`, `favicon-192.png` and `apple-touch-icon.png`, all cut from `public/idayat-ibrahim.jpg` and set in `app/layout.js`. The installed academy app keeps its own icons in `public/pwa`.
- Shared-link covers: `lib/content/share.js` (`shareCard()` sets openGraph and twitter together) and `public/share/*.jpg`, 1200x630, with the bottom left kept empty for the title x prints there.
- Admin price, delete and uploads: `app/admin/library-actions.js` (used by `CoursePriceEditor`, `CourseRowActions`, `ConfirmAction` and the editor's "Update live price"). A direct price change writes `courses` and the private draft together and keeps `course_workspaces.base_updated_at` equal to `courses.updated_at`, or the editor reports a conflict. A course with orders, enrolments or certificates can only go to Trash. `lib/data/uploads.js` lists stored files and what uses them; a file in use can't be deleted.
- `Components/screen/PriceBar.jsx` keeps the price and Enroll button at the bottom of `/academy` while scrolling. It hides while anything marked `data-priced` or the footer is on screen, and for enrolled students. New blocks that show the price need `data-priced`.
- A running sale is `courseSale(course)` in `lib/data/courses.js` (`was`, `save`); show it wherever a price is shown.
- With `useStill()`, change motion's `transition` and never `initial`: flipping `initial` to false after load leaves the element hidden for reduced-motion visitors.
- `useCourseFormCapture` must read the form after React's own onChange (`setTimeout`, not a microtask), or controlled fields snap back while typing.
- Quotes and figures must be real: client quotes are labelled as clients, `REVIEWS` is for students.

Brand elsewhere: white, ink `#080808`, hairlines `#e8e8e8`, brand green `#174c38` as the one accent (buttons, avatar, progress, credits). Never pair green with black text. Fonts: Geist (everything), Inter 600 (buttons), Kantumruy Pro (badge/labels).

## Conventions

- Comment style: short, lowercase, practical. Section markers are `// ---- name ----`. No JSDoc blocks, no banner rulers.
- JS only (no TypeScript). Path alias `@/*` → repo root.

## Verify changes

```bash
npm run build
npx eslint Components lib app
npm run dev
```
