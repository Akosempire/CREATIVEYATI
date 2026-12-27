import { COVERS, shareCard } from "@/lib/content/share";
import Image from "next/image";
import Link from "next/link";
import CourseCheck from "@/Components/screen/CourseCheck";
import Bookshelf from "@/Components/screen/Bookshelf";
import ClientFilms from "@/Components/screen/ClientFilms";
import { FilmButton, FilmSwitch, LoopFilm } from "@/Components/screen/Film";
import Laurels from "@/Components/screen/Laurels";
import NameCertificate from "@/Components/screen/NameCertificate";
import PressButton from "@/Components/screen/PressButton";
import PriceStage from "@/Components/screen/PriceStage";
import Read from "@/Components/screen/Read";
import PublicFooter from "@/Components/PublicFooter";
import StackOpening from "@/Components/site/StackOpening";
import ScreenMotion from "@/Components/screen/ScreenMotion";
import PriceBar from "@/Components/screen/PriceBar";
import ScreenNav from "@/Components/screen/ScreenNav";
import { countStudents, coursePrice, courseSale, getPublicCourse, getPublishedCourses, getStudentCourseAccess } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/data/site";
import { getPublicSocialLinks } from "@/lib/data/social";
import { getShowcase } from "@/lib/data/showcase";
import { getStudentUser } from "@/lib/supabase/server";
import { courseLength, courseStats, formatDuration, moduleDuration, titleCase } from "@/lib/course-format";
import { formatPrice } from "@/lib/money/format";
import { getYouTubeId } from "@/lib/youtube";
import { TESTIMONIALS } from "@/lib/content/home";
import { FILM_CLIPS, FILM_LINKS, LAURELS, SCREEN, SPINES } from "@/lib/content/academy-screen";
import { AUDIENCE, FAQS, HERO, INSTRUCTOR, MODULE_COPY, REASONS, REVIEWS, UPCOMING, courseIncludes } from "@/lib/content/academy";
import css from "./academy.module.css";

const origin = "https://aivideocreator.cv";
const portrait = "/idayat-ibrahim.jpg";
export const metadata = {
  title: { absolute: "Learn AI Video Creation | Idayat Ibrahim Academy" },
  description: "The step-by-step recorded course that takes you from your first prompt to finished, paid-quality AI videos: realistic characters, AI video, CapCut editing and how to get clients.",
  alternates: { canonical: `${origin}/academy` },
  ...shareCard({ title: "Learn AI video creation. Start earning from it.", description: "A step-by-step recorded course with Idayat Ibrahim: realistic characters, AI video, editing and how to get clients.", url: `${origin}/academy`, image: COVERS.academy }),
};

// each quote with the film it is about: a pasted link first, then the project
// with that name in its title, then the showreel, which is credited as such
function clientSlides(films, showreel) {
  const filmFor = (name) => {
    const linked = getYouTubeId(FILM_LINKS[name] || "");
    if (linked) return { film: { youtube: linked, title: `${name} film`, ratio: 9 / 16 }, credit: "" };
    const own = films.find((film) => film.youtube && film.title.toLowerCase().includes(name.toLowerCase()));
    if (own) return { film: pickFilm(own), credit: "" };
    return { film: showreel, credit: showreel ? "Playing: Idayat’s showreel" : "" };
  };
  return [
    ...REVIEWS.map((item) => ({ quote: item.quote, name: item.name, role: "Student", ...filmFor(item.name) })),
    ...TESTIMONIALS.map((item) => ({ quote: item.quote, name: item.name, role: "Client of Idayat", ...filmFor(item.name) })),
  ];
}
const pickFilm = (film) => film && { title: film.title, youtube: film.youtube, ratio: film.ratio, poster: film.poster, focal: film.focal };

// both are on the page and css shows one, so there is no wrong film for a moment;
// the hidden one never comes into view, so it never loads its video.
function BothFilms({ wide, tall, priority }) {
  return tall ? <><span className={css.onWide}><LoopFilm film={wide} priority={priority} sharp /></span><span className={css.onTall}><LoopFilm film={tall} priority={priority} sharp /></span></> : <LoopFilm film={wide} priority={priority} sharp />;
}

export default async function AcademyPage() {
  const [site, socials, courses, user, films, students] = await Promise.all([getSiteContent(), getPublicSocialLinks(), getPublishedCourses(), getStudentUser(), getShowcase(), countStudents()]);
  const listed = courses.find((item) => item.featured) || courses[0];
  const [fullCourse, access] = await Promise.all([
    listed ? getPublicCourse(listed.slug) : null,
    listed && user ? getStudentCourseAccess(listed.id) : null,
  ]);
  const course = fullCourse || listed || null;
  const enrolled = Boolean(access?.enrolled);

  const price = course ? coursePrice(course) : 0;
  const sale = course && !enrolled ? courseSale(course) : null;
  const priceLabel = !course ? "" : price === 0 ? "Free" : formatPrice(price, course.currency);
  const cta = !course ? { label: "Ask about training", href: "/#contact" }
    : enrolled ? { label: "Continue learning", href: `/learn/${course.slug}` }
    : { label: price === 0 ? "Enroll for free" : `Enroll now – ${priceLabel}`, href: `/checkout/${course.id}` };
  // what the enroll buttons turn into under the pointer
  const swap = !course ? "Send a message" : enrolled ? "Pick up where you left off" : "Start lesson 1 today";
  const modules = (course?.sections || []).filter((section) => section.lessons.length).map((section) => ({ ...section, title: titleCase(section.title) }));
  const stats = courseStats(modules);
  const length = courseLength(course);
  const includes = courseIncludes(course, stats, length);
  const others = courses.filter((item) => item.id !== course?.id);
  const booking = site.bookingUrl || "/#contact";
  const laurels = [[(students ?? LAURELS.studentsFallback).toLocaleString("en-NG"), LAURELS.students], LAURELS.clients, LAURELS.earned];

  // footage: a widescreen story film behind the hero, the showreel to watch
  const wide = films.filter((film) => film.ratio > 1.4 && film.youtube);
  const showreel = pickFilm(wide.find((film) => /showreel/i.test(film.title)) || wide[0] || films[0]);
  const heroFilm = pickFilm(wide.find((film) => /brand film|micro-drama|fashion/i.test(film.title)) || wide[0] || films[0]) || { poster: portrait, focal: "50% 24%" };
  // her work through the page: a wide film on computers, a tall one on phones held
  // upright. never the same film twice, and tall falls back to the wide one.
  const shown = new Set([heroFilm.youtube, showreel?.youtube]);
  const clientFilms = TESTIMONIALS.map((item) => item.name.toLowerCase());
  const spare = films.filter((film) => film.youtube && !clientFilms.some((name) => film.title.toLowerCase().includes(name)));
  const next = (tall, taste) => {
    const free = spare.filter((film) => !shown.has(film.youtube) && (tall ? film.ratio < 0.8 : film.ratio > 1.4));
    const found = free.find((film) => taste.test(film.title)) || free[0];
    if (found) shown.add(found.youtube);
    return pickFilm(found);
  };
  // the opening and the close have words over them, so they get the quiet, cinematic films first
  const heroTall = next(true, /nike|sneaker|fashion|workwear|zaron|gloss/i), finalTall = next(true, /nike|sneaker|fashion|workwear|zaron|gloss|kitchen/i);
  const reelTall = next(true, /drama|story|kitchen|commercial/i), stripTall = next(true, /drama|story|commercial|ugc/i);
  const stripWide = next(false, /drama|story|commercial|kitchen/i);
  // the stack that falls after the loading screen: the hero film opens, the rest are the other work
  const still = (film) => FILM_CLIPS[film.youtube] ? { src: `/films/${FILM_CLIPS[film.youtube]}.jpg`, photo: true } : ({ src: `https://i.ytimg.com/vi/${film.youtube}/hq2.jpg`, ratio: film.ratio });
  const stack = heroFilm.youtube ? [heroFilm, ...films.filter((film) => film.youtube && film.youtube !== heroFilm.youtube).slice(0, 6)].map(still) : [];
  if (stack.length && heroTall) stack[0].tall = still(heroTall);
  const instructorFilm = getYouTubeId(FILM_LINKS.instructor || "");
  const spine = (title) => SPINES.find(([match]) => match.test(title))?.[1] || title;
  const moduleCopy = (module) => MODULE_COPY.find((item) => item.match.test(module.title))?.body || module.description;
  const moduleNote = (module) => { const time = formatDuration(moduleDuration(module.lessons)); return `${module.lessons.length} ${module.lessons.length === 1 ? "lesson" : "lessons"}${time ? `, ${time}` : ""}`; };
  const topics = ["Realistic characters", "AI video clones", "Voice cloning", "UGC ads", "Brand films", "3D animation", "CapCut editing", "Finding clients"];

  const structuredData = { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": `${origin}/#idayat-ibrahim`, name: "Idayat Ibrahim", url: `${origin}/about`, jobTitle: "AI Video Creator, AI Video Editor and AI Tutor", homeLocation: { "@type": "Country", name: "Nigeria" } },
    { "@type": "EducationalOrganization", "@id": `${origin}/academy#organization`, name: "AI VIDEO CREATOR Academy", alternateName: "Idayat Ibrahim Academy", url: `${origin}/academy`, founder: { "@id": `${origin}/#idayat-ibrahim` } },
    ...courses.map((item) => ({ "@type": "Course", "@id": `${origin}/courses/${item.slug}#course`, name: item.title, description: item.shortDescription || undefined, url: `${origin}/courses/${item.slug}`, provider: { "@id": `${origin}/academy#organization` }, offers: { "@type": "Offer", price: coursePrice(item) / 100, priceCurrency: item.currency, category: coursePrice(item) ? "Paid" : "Free", url: `${origin}/checkout/${item.id}` } })),
  ] };

  return <main className={css.page} data-screen="full">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <ScreenNav signedIn={Boolean(user)} cta={{ label: enrolled ? "Continue" : "Enroll", href: cta.href }} socials={socials.filter((item) => item.url.startsWith("http")).map(({ label, url }) => ({ label, url }))}
      links={[...courses.map((item) => [`/courses/${item.slug}`, item.title]), ["/academy#curriculum", "Every lesson"], ["/academy#instructor", "Your instructor"], ["/academy#pricing", "Pricing"], ["/academy#questions", "Questions"]]} />
    <ScreenMotion />

    <StackOpening name="academy" films={stack} target="[data-opens]" />
    <section className={css.hero} data-opens="">
      <BothFilms wide={heroFilm} tall={heroTall} priority />
      <div>
        <h1 data-m="hero" aria-label={SCREEN.hero.join(" ")}>{SCREEN.hero.map((line) => <span key={line} aria-hidden="true"><span>{line}</span></span>)}</h1>
        <p className={css.heroSub} data-m="hero-after"><Read timed>{SCREEN.heroSub}</Read></p>
        <div className={css.pair} data-m="hero-after" data-priced=""><PressButton href={cta.href} swap={swap}>{cta.label}</PressButton><FilmButton film={showreel} swap="See Idayat’s work">Watch the showreel</FilmButton></div>
        {sale && <p className={css.sale} data-m="hero-after"><s><span className={css.srOnly}>Was </span>{sale.was}</s><span>{sale.save}</span></p>}
        <Laurels items={laurels} />
      </div>
      <FilmSwitch />
    </section>

    <section className={css.glide} data-m="glide" data-group="1">
      <h2><Read>{SCREEN.glide.title[0]} <em>{SCREEN.glide.title[1]}</em></Read></h2>
      <p className={css.lede}><Read>{HERO.body}</Read></p>
      <div className={css.glideBody}>
        <div className={css.band} aria-hidden="true">{SCREEN.glide.groups.map((group) => <span key={group.label}>{group.label}</span>)}</div>
        {SCREEN.glide.groups.map((group, index) => <div className={css.glideGroup} key={group.label} data-m={index ? "glide-second" : undefined}>
          <h3 className={css.srOnly}>{group.label}</h3>
          <ul>{group.lines.map((line) => <li key={line}><Read>{line}</Read></li>)}</ul>
        </div>)}
      </div>
    </section>

    <section id="work">
      <ClientFilms title={SCREEN.clients} slides={clientSlides(films, showreel)} />
    </section>

    {course && <section id="courses">
      <h2><Read>{SCREEN.shelf}</Read></h2>
      <Bookshelf course={{ title: course.title, cover: course.coverImageUrl, focal: `${course.coverFocalX}% ${course.coverFocalY}%`, body: course.shortDescription || HERO.body, note: `The whole course${stats.lessonCount ? `, ${stats.lessonCount} lessons` : ""}` }}
        modules={modules.map((module) => ({ id: module.id, title: module.title, short: spine(module.title), note: moduleNote(module), body: moduleCopy(module) }))}
        upcoming={UPCOMING.map(({ title, short, body }) => ({ title, short, body }))} price={priceLabel} sale={sale} cta={{ ...cta, swap, label: enrolled ? "Continue learning" : "Enroll now" }} more={`/courses/${course.slug}`} />
      {others.length > 0 && <div className={css.others}>{others.map((item) => <article key={item.id}><h3>{item.title}</h3><p>{item.shortDescription}</p><p className={css.price}>{coursePrice(item) ? formatPrice(coursePrice(item), item.currency) : "Free"}{courseSale(item) && <s><span className={css.srOnly}>Was </span>{courseSale(item).was}</s>}</p><PressButton href={`/courses/${item.slug}`} tone="dark" swap="See the course">Learn more</PressButton></article>)}</div>}
    </section>}

    {modules.length > 0 && <section className={css.syllabus} id="curriculum">
      <h2><Read>{SCREEN.syllabus}</Read></h2>
      {modules.map((module, index) => <details key={module.id} open={index === 0}>
        <summary><h3><Read>{module.title}</Read></h3><span>{moduleNote(module)}</span><b aria-hidden="true" /></summary>
        <div><p><Read>{moduleCopy(module)}</Read></p>
          <ol>{module.lessons.map((lesson) => <li key={lesson.id}>{lesson.isPreview ? <Link href={`/courses/${course.slug}/preview/${lesson.id}`}>{lesson.title}</Link> : <span><Read>{lesson.title}</Read></span>}<span>{lesson.isPreview ? "Watch free" : formatDuration(lesson.durationSeconds)}</span></li>)}</ol>
        </div>
      </details>)}
    </section>}

    <section className={css.finder}>
      <h2><Read>{SCREEN.finder}</Read></h2>
      <div className={css.pair}>{modules.length > 0 && <CourseCheck cta={cta} modules={modules.map((module) => ({ title: module.title, lessons: module.lessons.length }))} />}<PressButton href="#pricing" tone="dark" swap={price > 0 ? `${priceLabel}, once` : ""}>See the price</PressButton></div>
      {[[showreel, css.onWide], [reelTall || showreel, css.onTall]].map(([film, only]) => film && <div className={only} key={only}><div className={css.feature} style={{ "--shape": film.ratio }}><div data-m="grow"><LoopFilm film={film} fit="own" sharp /><FilmButton film={film} plain={css.play} label={`Play ${film.title}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="currentColor" /></svg></FilmButton></div></div></div>)}
      <div className={css.rows}><h3><Read>Who it’s for</Read></h3><ul>{AUDIENCE.map((item) => <li key={item}><Read>{item}</Read></li>)}</ul></div>
    </section>

    <section className={css.teacher} id="instructor">
      <div className={css.teacherPhoto}>{instructorFilm ? <LoopFilm film={{ youtube: instructorFilm, ratio: 9 / 16 }} /> : <Image src={portrait} alt="Idayat Ibrahim, AI video creator and Academy instructor" fill sizes="(max-width: 1099px) 100vw, 50vw" />}</div>
      <div><h2><Read>Learn from someone who does this every day.</Read></h2>{INSTRUCTOR.map((paragraph) => <p key={paragraph}><Read>{paragraph}</Read></p>)}</div>
    </section>

    <section className={css.reasons}>
      <h2><Read>Everything you need to start, in one place.</Read></h2>
      <dl>{REASONS.map(([title, body]) => <div key={title}><dt><Read>{title}</Read></dt><dd><Read>{body}</Read></dd></div>)}</dl>
    </section>

    {(stripWide || stripTall) && <section className={css.strip} aria-label="From Idayat’s portfolio">
      <BothFilms wide={stripWide || stripTall} tall={stripTall} />
      {[[stripWide || stripTall, css.onWide], [stripTall || stripWide, css.onTall]].map(([film, only]) => <div className={only} key={only}><div className={css.credit}><p>Made by Idayat<b>{film.title}</b></p><FilmButton film={film} size="small" swap="Play the film">Watch with sound</FilmButton></div></div>)}
    </section>}

    <section className={css.certificate}>
      <h2><Read>{SCREEN.certificate}</Read></h2>
      <NameCertificate academy={SCREEN.brand} course={course?.title || "your course"} signer="Idayat Ibrahim" />
    </section>

    <section className={css.pricing} id="pricing">
      <h2><Read>{SCREEN.pricing}</Read></h2>
      {course && <PriceStage title={course.title} price={priceLabel} sale={sale} note={price > 0 ? "One-time payment" : ""} items={includes.list} cta={{ ...cta, swap, label: enrolled ? "Continue learning" : "Enroll now" }} />}
      <ul className={css.soon}>{UPCOMING.map((item) => <li key={item.title}><h3><Read>{item.title}</Read></h3><p><Read>{item.body}</Read></p><PressButton href={item.href || "/#contact"} tone="dark" size="small" swap={item.href ? "" : "Send a message"}>{item.href ? "Learn more" : "Ask about it"}</PressButton></li>)}</ul>
    </section>

    <div className={css.ticker} aria-hidden="true"><p data-m="ticker">{[...topics, ...topics].map((topic, index) => <span key={index}>{topic}</span>)}</p></div>

    <section className={css.faq} id="questions">
      <h2><Read>Questions, answered.</Read></h2>
      <div>{FAQS.map(([question, answer]) => <details key={question}><summary><Read>{question}</Read><b aria-hidden="true" /></summary><p><Read>{answer}</Read></p></details>)}</div>
      <p>Something else on your mind? <Link href="/#contact">Send a message</Link></p>
    </section>

    <section className={css.final} data-priced="">
      <BothFilms wide={heroFilm} tall={finalTall} />
      <div><h2>Your first AI video is one lesson away.</h2><PressButton href={cta.href} swap={swap}>{cta.label}</PressButton>
        <p>Need a video for your brand instead? <a href={booking} {...(booking.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>Book a call</a></p></div>
    </section>

    {course && !enrolled && <PriceBar title={course.title} price={priceLabel} sale={sale} note={price > 0 ? "One-time payment" : "Free course"} cta={{ ...cta, swap, label: price > 0 ? "Enroll now" : "Enroll for free" }} />}
    <PublicFooter screen site={site} signedIn={Boolean(user)} here="/academy" />
  </main>;
}
