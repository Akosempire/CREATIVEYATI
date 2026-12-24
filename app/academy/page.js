import Image from "next/image";
import Link from "next/link";
import CourseCheck from "@/Components/screen/CourseCheck";
import { FilmButton, LoopFilm } from "@/Components/screen/Film";
import NameCertificate from "@/Components/screen/NameCertificate";
import QuoteSlider from "@/Components/screen/QuoteSlider";
import ScreenMotion from "@/Components/screen/ScreenMotion";
import ScreenNav from "@/Components/screen/ScreenNav";
import { coursePrice, getPublicCourse, getPublishedCourses, getStudentCourseAccess } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/data/site";
import { getPublicSocialLinks } from "@/lib/data/social";
import { getShowcase } from "@/lib/data/showcase";
import { getStudentUser } from "@/lib/supabase/server";
import { courseLength, courseStats, formatDuration, moduleDuration } from "@/lib/course-format";
import { formatPrice } from "@/lib/money/format";
import { TESTIMONIALS } from "@/lib/content/home";
import { SCREEN } from "@/lib/content/academy-screen";
import { AUDIENCE, FAQS, HERO, INSTRUCTOR, MODULE_COPY, PROOF, REASONS, REVIEWS, UPCOMING, courseIncludes } from "@/lib/content/academy";
import css from "./academy.module.css";

const origin = "https://aivideocreator.cv";
const portrait = "/idayat-ibrahim.jpg";
export const metadata = {
  title: { absolute: "Learn AI Video Creation | Idayat Ibrahim Academy" },
  description: "The step-by-step recorded course that takes you from your first prompt to finished, paid-quality AI videos: realistic characters, AI video, CapCut editing and how to get clients.",
  alternates: { canonical: `${origin}/academy` },
  openGraph: { title: "Learn AI video creation. Start earning from it.", description: "A step-by-step recorded course with Idayat Ibrahim: realistic characters, AI video, editing and how to get clients.", url: `${origin}/academy` },
};

const Arrow = () => <i aria-hidden="true">→</i>;
function Pill({ href, tone = "brand", children }) { return <Link className={`${css.pill} ${css[tone]}`} href={href}>{children} <Arrow /></Link>; }

// module names are typed in capitals in the admin; read them as titles here
function titleCase(text) {
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[\s:&/])([a-z])/g, (_, gap, letter) => gap + letter.toUpperCase()).replace(/\bAi\b/g, "AI").replace(/\bCapcut\b/g, "CapCut");
}

// client quotes over the film made for them, then the instructor in her own words
function quoteSlides(films) {
  const spare = films.filter((film) => !/showreel/i.test(film.title));
  const used = new Set();
  const still = (name) => {
    const film = spare.find((item) => !used.has(item.id) && item.title.toLowerCase().includes(name.toLowerCase())) || spare.find((item) => !used.has(item.id) && item.ratio > 1.4) || spare.find((item) => !used.has(item.id));
    if (film) used.add(film.id);
    return { image: film?.poster || portrait, focal: film?.focal || "50% 24%" };
  };
  // named matches first, so a client never loses their own film to someone else
  const clients = [...TESTIMONIALS].sort((a, b) => Number(spare.some((f) => f.title.toLowerCase().includes(b.name.toLowerCase()))) - Number(spare.some((f) => f.title.toLowerCase().includes(a.name.toLowerCase()))));
  return [
    ...REVIEWS.map((item) => ({ quote: item.quote, name: item.name, role: "Student", ...still(item.name) })),
    ...clients.map((item) => ({ quote: item.quote, name: item.name, role: "Client of Idayat", ...still(item.name) })),
    { quote: "If I could do it, you can too, and go even further.", name: "Idayat Ibrahim", role: "Your instructor", image: portrait, focal: "50% 26%" },
  ].slice(0, 6);
}

export default async function AcademyPage() {
  const [site, socials, courses, user, films] = await Promise.all([getSiteContent(), getPublicSocialLinks(), getPublishedCourses(), getStudentUser(), getShowcase()]);
  const listed = courses.find((item) => item.featured) || courses[0];
  const [fullCourse, access] = await Promise.all([
    listed ? getPublicCourse(listed.slug) : null,
    listed && user ? getStudentCourseAccess(listed.id) : null,
  ]);
  const course = fullCourse || listed || null;
  const enrolled = Boolean(access?.enrolled);

  const price = course ? coursePrice(course) : 0;
  const priceLabel = !course ? "" : price === 0 ? "Free" : formatPrice(price, course.currency);
  const cta = !course ? { label: "Ask about training", href: "/#contact" }
    : enrolled ? { label: "Continue learning", href: `/learn/${course.slug}` }
    : { label: price === 0 ? "Enroll for free" : `Enroll now – ${priceLabel}`, href: `/checkout/${course.id}` };
  const modules = (course?.sections || []).filter((section) => section.lessons.length).map((section) => ({ ...section, title: titleCase(section.title) }));
  const stats = courseStats(modules);
  const length = courseLength(course);
  const includes = courseIncludes(course, stats, length);
  const others = courses.filter((item) => item.id !== course?.id);
  const booking = site.bookingUrl || "/#contact";
  const figures = [...PROOF, stats.lessonCount ? [String(stats.lessonCount), "Step-by-step lessons"] : ["1:1", "Lessons at your own pace"]];

  // footage: a widescreen story film behind the hero, the showreel to watch
  const pick = (film) => film && { title: film.title, poster: film.poster, focal: film.focal, youtube: film.youtube };
  const wide = films.filter((film) => film.ratio > 1.4 && film.youtube);
  const showreel = pick(wide.find((film) => /showreel/i.test(film.title)) || wide[0] || films[0]);
  const heroFilm = pick(wide.find((film) => /brand film|micro-drama|fashion/i.test(film.title)) || wide[0] || films[0]) || { poster: portrait, focal: "50% 24%" };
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

    <section className={css.hero}>
      <LoopFilm film={heroFilm} priority />
      <div>
        <p className={css.label} data-m="hero-after">{SCREEN.brand}</p>
        <h1 data-m="hero" aria-label={SCREEN.hero.join(" ")}>{SCREEN.hero.map((line) => <span key={line} aria-hidden="true"><span>{line}</span></span>)}</h1>
        <div className={css.pair} data-m="hero-after"><Pill href={cta.href}>{cta.label}</Pill>
          <FilmButton film={showreel} className={`${css.pill} ${css.white}`}>Watch the showreel <i aria-hidden="true">▶</i></FilmButton>
        </div>
        <p className={css.trust} data-m="hero-after">{HERO.trust}</p>
      </div>
    </section>

    <section className={css.glide} data-m="glide" data-group="1">
      <h2>{SCREEN.glide.title[0]} <em>{SCREEN.glide.title[1]}</em></h2>
      <p className={css.lede}>{HERO.body}</p>
      <div className={css.glideBody}>
        <div className={css.band} aria-hidden="true">{SCREEN.glide.groups.map((group) => <span key={group.label}>{group.label}</span>)}</div>
        {SCREEN.glide.groups.map((group, index) => <div className={css.glideGroup} key={group.label} data-m={index ? "glide-second" : undefined}>
          <h3 className={css.srOnly}>{group.label}</h3>
          <ul>{group.lines.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>)}
      </div>
    </section>

    <section className={css.stats}>
      <h2>{SCREEN.stats}</h2>
      <dl>{figures.map(([figure, label]) => <div key={label}><dt>{label}</dt><dd data-m="stat"><span className={css.srOnly}>{figure}</span>{[...figure].map((character, index) => <span key={index} aria-hidden="true"><i>{character}</i></span>)}</dd></div>)}</dl>
    </section>

    <QuoteSlider slides={quoteSlides(films)} label="What people say" />

    {course && <section className={css.courses} id="courses">
      <h2>{SCREEN.course[0]} <em>{SCREEN.course[1]}</em> {SCREEN.course[2]}</h2>
      <p className={css.rowLabel}>AI video</p>
      <article className={css.course}>
        <div>
          <h3 className={css.wordmark}>{course.title}</h3>
          <p>{course.shortDescription || HERO.body}</p>
          <ul>{REASONS.slice(0, 4).map(([title]) => <li key={title}>{title.replace(/\.$/, "")}</li>)}</ul>
          <p className={css.price}>{priceLabel}{price > 0 && <small>One-time payment</small>}</p>
          <div className={css.pair}><Pill href={cta.href}>{enrolled ? "Continue learning" : "Enroll now"}</Pill><Pill href={`/courses/${course.slug}`} tone="outline">Learn more</Pill></div>
        </div>
        <div className={css.box} aria-hidden="true"><div>
          <span className={css.boxSide} />
          <span className={css.boxFront}><b>{SCREEN.brand}</b><Image src={portrait} alt="" fill sizes="380px" /><strong>{course.title}</strong></span>
        </div></div>
      </article>
      {others.length > 0 && <><p className={css.rowLabel}>More courses</p><div className={css.others}>{others.map((item) => <article key={item.id}><h3>{item.title}</h3><p>{item.shortDescription}</p><p className={css.price}>{coursePrice(item) ? formatPrice(coursePrice(item), item.currency) : "Free"}</p><Pill href={`/courses/${item.slug}`} tone="outline">Learn more</Pill></article>)}</div></>}
    </section>}

    {modules.length > 0 && <section className={css.syllabus} id="curriculum">
      <h2>{SCREEN.syllabus}</h2>
      {modules.map((module, index) => {
        const time = formatDuration(moduleDuration(module.lessons));
        const copy = MODULE_COPY.find((item) => item.match.test(module.title))?.body || module.description;
        return <details key={module.id} open={index === 0}>
          <summary><span>[ {String(index + 1).padStart(2, "0")} ]</span><h3>{module.title}</h3><span>{module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}{time && <>, {time}</>}</span><b aria-hidden="true" /></summary>
          <div><p>{copy}</p>
            <ol>{module.lessons.map((lesson) => <li key={lesson.id}>{lesson.isPreview ? <Link href={`/courses/${course.slug}/preview/${lesson.id}`}>{lesson.title}</Link> : <span>{lesson.title}</span>}<span>{lesson.isPreview ? "Watch free" : formatDuration(lesson.durationSeconds)}</span></li>)}</ol>
          </div>
        </details>;
      })}
    </section>}

    <section className={css.finder}>
      <h2>{SCREEN.finder}</h2>
      <div className={css.pair}>{modules.length > 0 && <CourseCheck cta={cta} modules={modules.map((module) => ({ title: module.title, lessons: module.lessons.length }))} />}<Link className={`${css.pill} ${css.brand}`} href="#pricing">See the price <Arrow /></Link></div>
      {showreel && <div className={css.feature}><div data-m="grow"><LoopFilm film={showreel} /><FilmButton film={showreel} className={css.play} label={`Play ${showreel.title}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="currentColor" /></svg></FilmButton></div></div>}
      <div className={css.rows}><h3>Who it’s for</h3><ul>{AUDIENCE.map((item) => <li key={item}>{item}</li>)}</ul></div>
    </section>

    <section className={css.teacher} id="instructor">
      <div className={css.teacherPhoto}><Image src={portrait} alt="Idayat Ibrahim, AI video creator and Academy instructor" fill sizes="(max-width: 1099px) 100vw, 50vw" /></div>
      <div><h2>Learn from someone who does this every day.</h2>{INSTRUCTOR.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    </section>

    <section className={css.reasons}>
      <h2>Everything you need to start, in one place.</h2>
      <dl>{REASONS.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
    </section>

    <section className={css.certificate}>
      <h2>{SCREEN.certificate}</h2>
      <NameCertificate academy={SCREEN.brand} course={course?.title || "your course"} signer="Idayat Ibrahim" />
    </section>

    <section className={css.pricing} id="pricing">
      <h2>{SCREEN.pricing}</h2>
      <div>
        {course && <PriceCard highlight tag="Open now" title={course.title} price={priceLabel} note={price > 0 ? "One-time payment" : ""} items={includes.list}><Pill href={cta.href}>{enrolled ? "Continue learning" : "Enroll now"}</Pill></PriceCard>}
        {UPCOMING.map((item) => <PriceCard key={item.title} tag={item.href ? "Open now" : "Coming soon"} title={item.title} body={item.body}><Pill href={item.href || "/#contact"} tone="outline">{item.href ? "Learn more" : "Ask about it"}</Pill></PriceCard>)}
      </div>
    </section>

    <div className={css.ticker} aria-hidden="true"><p data-m="ticker">{[...topics, ...topics].map((topic, index) => <span key={index}>{topic}</span>)}</p></div>

    <section className={css.faq} id="questions">
      <h2>Questions, answered.</h2>
      <div>{FAQS.map(([question, answer]) => <details key={question}><summary>{question}<b aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
      <p>Something else on your mind? <Link href="/#contact">Send a message</Link></p>
    </section>

    <section className={css.final}>
      <LoopFilm film={heroFilm} />
      <div><h2>Your first AI video is one lesson away.</h2><Pill href={cta.href}>{cta.label}</Pill>
        <p>Need a video for your brand instead? <a href={booking} {...(booking.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>Book a call</a></p></div>
    </section>

    <footer className={css.footer}>
      <p>{SCREEN.brand}</p>
      <div><span>© {new Date().getFullYear()} {site.creatorName || "Idayat Ibrahim"}</span><nav aria-label="Footer"><Link href="/">Idayat’s work</Link><Link href="/courses">Courses</Link><Link href="/verify">Verify a certificate</Link><Link href={user ? "/learn" : "/login"}>{user ? "My learning" : "Log in"}</Link></nav><span>{SCREEN.tagline}</span></div>
    </footer>
  </main>;
}

function PriceCard({ highlight = false, tag, title, price, note, body, items = [], children }) {
  return <article className={css.card} data-highlight={highlight || undefined}>
    <p className={css.tag}>{tag}</p><h3>{title}</h3>
    {price && <p className={css.price}>{price}{note && <small>{note}</small>}</p>}
    {body && <p>{body}</p>}
    {items.length > 0 && <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
    {children}
  </article>;
}
