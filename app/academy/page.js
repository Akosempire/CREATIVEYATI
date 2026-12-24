import Image from "next/image";
import Link from "next/link";
import AcademyHeader from "@/Components/AcademyHeader";
import CourseCard from "@/Components/CourseCard";
import Laurel from "@/Components/academy/Laurel";
import NameCertificate from "@/Components/academy/NameCertificate";
import PublicFooter from "@/Components/PublicFooter";
import ShowcaseMedia from "@/Components/site/ShowcaseMedia";
import { countCourseStudents, coursePrice, getPublicCourse, getPublishedCourses, getStudentCourseAccess } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/data/site";
import { getPublicSocialLinks } from "@/lib/data/social";
import { clientItem, getShowcase } from "@/lib/data/showcase";
import { getStudentUser } from "@/lib/supabase/server";
import { courseLength, courseStats, formatDuration, moduleDuration } from "@/lib/course-format";
import { formatPrice } from "@/lib/money/format";
import { AUDIENCE, FAQS, HERO, INSTRUCTOR, MODULE_COPY, PROOF, REASONS, REVIEWS, STUDENT_COUNT_FROM, STUDENT_FACES, UPCOMING, courseIncludes } from "@/lib/content/academy";
import "./academy.css";

const origin = "https://aivideocreator.cv";
const academy = "AI Video Creator Academy";
export const metadata = {
  title: { absolute: "Learn AI Video Creation | Idayat Ibrahim Academy" },
  description: "The step-by-step recorded course that takes you from your first prompt to finished, paid-quality AI videos: realistic characters, AI video, CapCut editing and how to get clients.",
  alternates: { canonical: `${origin}/academy` },
  openGraph: { title: "Learn AI video creation. Start earning from it.", description: "A step-by-step recorded course with Idayat Ibrahim: realistic characters, AI video, editing and how to get clients.", url: `${origin}/academy` },
};

function Enroll({ cta }) { return <Link className="ac-enroll" href={cta.href}>{cta.label}</Link>; }

export default async function AcademyPage() {
  const [site, socialLinks, courses, user, showcase] = await Promise.all([getSiteContent(), getPublicSocialLinks(), getPublishedCourses(), getStudentUser(), getShowcase()]);
  const listed = courses.find((item) => item.featured) || courses[0];
  const [fullCourse, students, access] = await Promise.all([
    listed ? getPublicCourse(listed.slug) : null,
    listed ? countCourseStudents(listed.id) : 0,
    listed && user ? getStudentCourseAccess(listed.id) : null,
  ]);
  const course = fullCourse || listed || null;
  const enrolled = Boolean(access?.enrolled);
  const films = showcase.slice(0, 10);

  const price = course ? coursePrice(course) : 0;
  const priceLabel = !course ? "" : price === 0 ? "Free" : formatPrice(price, course.currency);
  const cta = !course ? { label: "Ask about training", href: "/#contact" }
    : enrolled ? { label: "Continue learning", href: `/learn/${course.slug}` }
    : { label: price === 0 ? "Enroll for free" : `Enroll now – ${priceLabel}`, href: `/checkout/${course.id}` };
  const modules = (course?.sections || []).filter((section) => section.lessons.length);
  const stats = courseStats(modules);
  const includes = courseIncludes(course, stats, courseLength(course));
  const facts = [...PROOF, stats.lessonCount ? [String(stats.lessonCount), "step-by-step lessons"] : ["Recorded", "lessons, at your own pace"]];
  const others = courses.filter((item) => item.id !== course?.id);
  const booking = site.bookingUrl || "/#contact";
  // lessons are numbered straight through the course, not per module
  const firstNumber = modules.map((_, index) => 1 + modules.slice(0, index).reduce((sum, module) => sum + module.lessons.length, 0));

  const structuredData = { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": `${origin}/#idayat-ibrahim`, name: "Idayat Ibrahim", url: `${origin}/about`, jobTitle: "AI Video Creator, AI Video Editor and AI Tutor", homeLocation: { "@type": "Country", name: "Nigeria" } },
    { "@type": "EducationalOrganization", "@id": `${origin}/academy#organization`, name: "AI VIDEO CREATOR Academy", alternateName: "Idayat Ibrahim Academy", url: `${origin}/academy`, founder: { "@id": `${origin}/#idayat-ibrahim` } },
    ...courses.map((item) => ({ "@type": "Course", "@id": `${origin}/courses/${item.slug}#course`, name: item.title, description: item.shortDescription || undefined, url: `${origin}/courses/${item.slug}`, provider: { "@id": `${origin}/academy#organization` }, offers: { "@type": "Offer", price: coursePrice(item) / 100, priceCurrency: item.currency, category: coursePrice(item) ? "Paid" : "Free", url: `${origin}/checkout/${item.id}` } })),
  ] };

  return <main className="ac" data-no-reveal>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <AcademyHeader site={{ ...site, creatorName: academy }} signedIn={Boolean(user)} cta={course ? { label: enrolled ? "Continue" : "Enroll", href: cta.href } : null} />

    <div className="ac-room">
      <section className="ac-hero" aria-labelledby="academy-heading">
        <div className="ac-hero-copy">
          <h1 id="academy-heading">{HERO.title}</h1>
          <p className="ac-lede">{HERO.body}</p>
          <Enroll cta={cta} />
          <ul className="ac-perks">{HERO.perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
          <Link className="ac-join" href={cta.href}>
            <span className="ac-faces" aria-hidden="true">
              {(STUDENT_FACES.length ? STUDENT_FACES.slice(0, 3) : [{ src: "/idayat-ibrahim.jpg", name: "Idayat" }]).map((face) => <Image key={face.src} src={face.src} alt="" width={80} height={80} />)}
              <i>you</i>
            </span>
            <span>{students >= STUDENT_COUNT_FROM ? <>Join <b>{students.toLocaleString("en-NG")}</b> students already learning here</> : <>Take your place in <b>Idayat’s</b> class</>}</span>
            <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M0 6h14M9.5 1.5L14 6l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </Link>
        </div>
        <NameCertificate academy={academy} course={course?.title || "your course"} signer="Idayat Ibrahim" />
      </section>

      <ul className="ac-stats">{facts.map(([big, small], index) => <li key={small}>
        <Laurel /><div><strong>{big}</strong><span>{small}</span></div><Laurel flip />
        {index === facts.length - 1 && modules.length > 0 && <a className="ac-note" href="#curriculum"><svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M18 14C11 15 6 11 5 3M1.500 7L5 2.500 9.500 6" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" /></svg>see every one</a>}
      </li>)}</ul>
    </div>

    {films.length > 0 && <section className="ac-films" aria-labelledby="films-heading">
      <h2 id="films-heading">Made by your instructor</h2>
      <p>{HERO.trust}</p>
      <ul tabIndex={0} aria-label="Films by Idayat Ibrahim">{films.map((film, index) => <li key={film.id} style={{ "--ratio": film.ratio }}><ShowcaseMedia item={clientItem(film)} priority={index < 2} /></li>)}</ul>
    </section>}

    <section className="ac-reasons" aria-labelledby="reasons-heading">
      <h2 id="reasons-heading">Everything you need to start, in one place.</h2>
      <dl>{REASONS.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
      <Enroll cta={cta} />
    </section>

    {modules.length > 0 && <section className="ac-syllabus" id="curriculum" aria-labelledby="syllabus-heading">
      <header><h2 id="syllabus-heading">What’s inside</h2><p>{stats.lessonCount} lessons in {modules.length} modules{courseLength(course) ? `, ${courseLength(course)} of video` : ""}</p></header>
      {modules.map((module, index) => {
        const length = formatDuration(moduleDuration(module.lessons));
        const copy = MODULE_COPY.find((item) => item.match.test(module.title))?.body || module.description;
        return <article className="ac-module" key={module.id}>
          <div className="ac-module-head">
            <p>Module {index + 1}</p>
            <h3>{titleCase(module.title)}</h3>
            {copy && <p>{copy}</p>}
            <p>{module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}{length ? `, ${length}` : ""}</p>
          </div>
          <ol start={firstNumber[index]}>{module.lessons.map((lesson, position) => <li key={lesson.id}>
            <span>{firstNumber[index] + position}</span>
            <span>{lesson.isPreview ? <Link href={`/courses/${course.slug}/preview/${lesson.id}`}>{lesson.title}</Link> : lesson.title}</span>
            <span>{lesson.isPreview ? "Watch free" : formatDuration(lesson.durationSeconds)}</span>
          </li>)}</ol>
        </article>;
      })}
      <Enroll cta={cta} />
    </section>}

    <section className="ac-get">
      <div><h2>What you get</h2>
        <ul>{includes.list.map((item) => <li key={item}><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M1.500 7.500l5 5L16.500 1.500" fill="none" stroke="currentColor" strokeWidth="2" /></svg>{item}</li>)}</ul>
        <Enroll cta={cta} />
      </div>
      <div><h2>Who it’s for</h2><ul>{AUDIENCE.map((item) => <li key={item}>{item}</li>)}</ul></div>
    </section>

    <section className="ac-teacher" id="instructor" aria-labelledby="teacher-heading">
      <div className="ac-teacher-photo"><Image src="/idayat-ibrahim.jpg" alt="Idayat Ibrahim, AI video creator and Academy instructor" fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
      <div className="ac-teacher-copy"><h2 id="teacher-heading">Learn from someone who does this every day.</h2>
        {INSTRUCTOR.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Enroll cta={cta} />
      </div>
    </section>

    {REVIEWS.length > 0 && <section className="ac-reviews"><h2>What students say</h2>
      <ul>{REVIEWS.map((review) => <li key={review.name}><blockquote>{review.quote}</blockquote><p>{review.name}{review.handle && <span>{review.handle}</span>}</p></li>)}</ul>
    </section>}

    {course && <section className="ac-price" id="courses" aria-labelledby="price-heading"><div>
      <div><h2 id="price-heading">{course.title}</h2><ul>{includes.short.map((item) => <li key={item}>{item}</li>)}</ul></div>
      <div><p><strong>{priceLabel}</strong>{price > 0 && "one-time payment"}</p><Link className="ac-enroll" href={cta.href}>{enrolled ? cta.label : "Enroll now"}</Link></div>
    </div></section>}

    <section className="ac-faq" id="questions"><div><h2>Before you enroll</h2><p>Have something else in mind? <Link href="/#contact">Send a message.</Link></p></div>
      <div>{FAQS.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>

    <section className="ac-final">
      <h2>Your first AI video is one lesson away.</h2>
      <Enroll cta={cta} />
      <p>Need a video for your brand instead? <a href={booking} {...(booking.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>Book a call.</a></p>
    </section>

    <section className="ac-more">
      {others.length > 0 && <><h2>More courses</h2><div className="course-grid">{others.map((item) => <CourseCard key={item.id} course={item} />)}</div></>}
      <h2>Coming soon</h2>
      <ul>{UPCOMING.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.body}</p>{item.href && <Link href={item.href}>Find out more</Link>}</li>)}</ul>
    </section>
    <PublicFooter site={site} socialLinks={socialLinks} />
  </main>;
}

// module names are typed in capitals in the admin; read them as titles here
function titleCase(text) {
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[\s:&/])([a-z])/g, (_, gap, letter) => gap + letter.toUpperCase()).replace(/\bAi\b/g, "AI").replace(/\bCapcut\b/g, "CapCut");
}
