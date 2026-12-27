import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PublicFooter from "@/Components/PublicFooter";
import { FilmButton } from "@/Components/screen/Film";
import PressButton from "@/Components/screen/PressButton";
import Read from "@/Components/screen/Read";
import ScreenMotion from "@/Components/screen/ScreenMotion";
import ScreenNav from "@/Components/screen/ScreenNav";
import { AUDIENCE, FAQS, INSTRUCTOR, MODULE_COPY, REASONS, courseIncludes } from "@/lib/content/academy";
import { COVERS, shareCard } from "@/lib/content/share";
import { courseLength, courseStats, formatDuration, moduleDuration, readDescription, titleCase } from "@/lib/course-format";
import { coursePrice, courseSale, getPublicCourse, getStudentCourseAccess } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/data/site";
import { getStudentUser } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/money/format";
import { getYouTubeId } from "@/lib/youtube";
import room from "@/app/academy/academy.module.css";
import css from "./course.module.css";

const origin = "https://aivideocreator.cv";
const portrait = "/idayat-ibrahim.jpg";
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) return {};
  const title = course.seoTitle || course.title, description = course.seoDescription || course.shortDescription, cover = course.ogImageUrl || course.coverImageUrl;
  return { title, description, alternates: { canonical: `${origin}/courses/${slug}` }, ...shareCard({ title, description, url: `${origin}/courses/${slug}`, image: cover ? { url: cover, alt: course.title } : COVERS.academy }) };
}

// one course, for someone deciding whether to buy it. the academy page tells the
// story; this one answers what, how much, what's inside, for whom and by whom.
export default async function CoursePage({ params }) {
  const { slug } = await params;
  const [course, site, user] = await Promise.all([getPublicCourse(slug), getSiteContent(), getStudentUser()]);
  if (!course) notFound();
  const access = user ? await getStudentCourseAccess(course.id) : null;
  const enrolled = Boolean(access?.enrolled);

  const modules = course.sections.filter((section) => section.lessons.length).map((section) => ({ ...section, title: titleCase(section.title) }));
  const lessons = modules.flatMap((module) => module.lessons);
  const done = new Set((access?.progress || []).filter((row) => row.completed).map((row) => row.lesson_id));
  const completed = lessons.filter((lesson) => done.has(lesson.id)).length;
  const stats = courseStats(modules), length = courseLength(course);
  const free = lessons.find((lesson) => lesson.isPreview);

  const price = coursePrice(course), priceLabel = price === 0 ? "Free" : formatPrice(price, course.currency);
  const sale = courseSale(course), before = sale?.was || "";
  const cta = enrolled ? { label: completed ? "Continue learning" : "Start the course", href: `/learn/${course.slug}`, swap: "Pick up where you left off" }
    : { label: price === 0 ? "Enroll for free" : "Enroll now", href: `/checkout/${course.id}`, swap: "Start lesson 1 today" };

  // the written academy copy describes this one course; another course uses only its own fields
  const known = modules.length > 0 && modules.every((module) => MODULE_COPY.some((item) => item.match.test(module.title)));
  const { blocks, audience } = readDescription(course.description, course.title);
  const outcomes = course.learningOutcomes.length ? course.learningOutcomes.map((item) => [item]) : known ? REASONS : [];
  const people = course.targetAudience.length ? course.targetAudience : audience.length ? audience : known ? AUDIENCE : [];
  const includes = known ? courseIncludes(course, stats, length).list : [stats.lessonCount && `${plural(stats.lessonCount, "recorded lesson")}${length ? ` (${length} of video)` : ""}`, "Learn at your own pace, on phone or laptop"].filter(Boolean);
  const moduleCopy = (module) => module.description || MODULE_COPY.find((item) => item.match.test(module.title))?.body;
  const moduleNote = (module) => { const time = formatDuration(moduleDuration(module.lessons)); return `${plural(module.lessons.length, "lesson")}${time ? `, ${time}` : ""}`; };
  const promo = getYouTubeId(course.promotionalVideoUrl || course.promotionalEmbedUrl || "");
  const facts = [course.difficulty && (/levels?$/i.test(course.difficulty) ? course.difficulty : `${course.difficulty} level`), stats.lessonCount && plural(stats.lessonCount, "lesson"), length && `${length} of video`, course.language && `In ${course.language}`].filter(Boolean);

  const structuredData = { "@context": "https://schema.org", "@type": "Course", "@id": `${origin}/courses/${slug}#course`, name: course.title, description: course.shortDescription || undefined, url: `${origin}/courses/${slug}`, provider: { "@type": "EducationalOrganization", "@id": `${origin}/academy#organization`, name: "AI VIDEO CREATOR Academy", url: `${origin}/academy` }, offers: { "@type": "Offer", price: price / 100, priceCurrency: course.currency, category: price ? "Paid" : "Free", url: `${origin}/checkout/${course.id}` } };

  return <main className={room.page} data-screen="full">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <ScreenNav signedIn={Boolean(user)} cta={{ label: enrolled ? "Continue" : "Enroll", href: cta.href }} links={[["#lessons", "Every lesson"], ...(known ? [["#questions", "Questions"]] : []), ["/courses", "All courses"], ["/academy", "The academy"]]} />
    <ScreenMotion />

    <section className={css.top}>
      <div>
        <p className={css.crumb} data-m="hero-after"><Link href="/courses">All courses</Link></p>
        <h1 data-m="hero" aria-label={course.title}><span aria-hidden="true"><span>{course.title}</span></span></h1>
        {course.shortDescription && <p className={css.lede} data-m="hero-after"><Read timed>{course.shortDescription}</Read></p>}
        <ul className={css.facts} data-m="hero-after">{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
        <div className={css.buy} data-m="hero-after">
          {enrolled ? <p className={css.price}><span>{completed} of {lessons.length} lessons done</span></p> : <p className={css.price}><strong>{priceLabel}</strong>{before && <s><span className={room.srOnly}>Was </span>{before}</s>}{sale && <b className={css.save}>{sale.save}</b>}{price > 0 && <span>One-time payment</span>}</p>}
          <div><PressButton href={cta.href} swap={cta.swap}>{cta.label}</PressButton>
            {promo ? <FilmButton film={{ youtube: promo, title: `${course.title}, the preview`, ratio: course.promotionalAspectRatio }} tone="dark" swap="Play the preview">Watch the preview</FilmButton>
              : free && !enrolled ? <PressButton href={`/courses/${course.slug}/preview/${free.id}`} tone="dark" swap="No payment needed">Watch a free lesson</PressButton>
              : <PressButton href="#lessons" tone="dark" swap={plural(stats.lessonCount, "lesson")}>See every lesson</PressButton>}</div>
        </div>
      </div>
      <div className={css.cover} data-m="hero-after"><Image src={course.coverImageUrl || portrait} alt={course.coverImageUrl ? `${course.title}, the course cover` : ""} fill sizes="(max-width: 1099px) 100vw, 50vw" style={{ objectPosition: `${course.coverFocalX}% ${course.coverFocalY}%` }} unoptimized priority /></div>
    </section>

    <div className={css.body}>
      <div className={css.main}>
        {outcomes.length > 0 && <section>
          <h2><Read>What you’ll walk away with</Read></h2>
          <ul className={css.outcomes}>{outcomes.map(([title, body]) => <li key={title}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg><div><h3><Read>{title}</Read></h3>{body && <p><Read>{body}</Read></p>}</div></li>)}</ul>
        </section>}

        {modules.length > 0 && <section className={`${room.syllabus} ${css.lessons}`} id="lessons">
          <h2><Read>Every lesson, before you pay</Read></h2>
          <p className={css.note}><Read>{`${plural(modules.length, "module")}, ${plural(stats.lessonCount, "lesson")}${length ? `, ${length} of video` : ""}. ${enrolled ? "They’re all open to you." : "They all open as soon as you enroll."}`}</Read></p>
          {modules.map((module, index) => <details key={module.id} open={index === 0}>
            <summary><h3><Read>{module.title}</Read></h3><span>{moduleNote(module)}</span><b aria-hidden="true" /></summary>
            <div>{moduleCopy(module) && <p><Read>{moduleCopy(module)}</Read></p>}
              <ol>{module.lessons.map((lesson) => {
                const href = enrolled ? `/learn/${course.slug}/lesson/${lesson.id}` : lesson.isPreview ? `/courses/${course.slug}/preview/${lesson.id}` : "";
                return <li key={lesson.id}>{href ? <Link href={href}>{lesson.title}</Link> : <span><Read>{lesson.title}</Read></span>}<span>{done.has(lesson.id) ? "Done" : !enrolled && lesson.isPreview ? "Watch free" : formatDuration(lesson.durationSeconds)}</span></li>;
              })}</ol></div>
          </details>)}
        </section>}

        {people.length > 0 && <section>
          <h2><Read>Who it’s for</Read></h2>
          <ul className={css.plain}>{people.map((item) => <li key={item}><Read>{item}</Read></li>)}</ul>
        </section>}

        {blocks.length > 0 && <section className={css.about}>
          <h2><Read>About this course</Read></h2>
          {blocks.map((block, index) => block.kind === "list" ? <ul className={css.plain} key={index}>{block.items.map((item) => <li key={item}><Read>{item}</Read></li>)}</ul>
            : block.kind === "heading" ? <h3 key={index}><Read>{block.text}</Read></h3> : <p key={index}><Read>{block.text}</Read></p>)}
        </section>}

        {course.requirements.length > 0 && <section>
          <h2><Read>What you need</Read></h2>
          <ul className={css.plain}>{course.requirements.map((item) => <li key={item}><Read>{item}</Read></li>)}</ul>
        </section>}

        {course.materials?.length > 0 && <section>
          <h2><Read>Free to open now</Read></h2>
          <ul className={css.plain}>{course.materials.map((item) => <li key={item.id}><a href={`/api/learn/resources/${item.id}`} target="_blank" rel="noreferrer">{item.title}</a>{item.description && <p>{item.description}</p>}</li>)}</ul>
        </section>}

        {known && <section className={css.teacher}>
          <div><Image src={portrait} alt="Idayat Ibrahim" fill sizes="(max-width: 600px) 100vw, 300px" /></div>
          <div><h2><Read>Taught by Idayat Ibrahim</Read></h2><p><Read>{INSTRUCTOR[0]}</Read></p><p><Link href="/">See her work</Link></p></div>
        </section>}

        {known && <section className={`${room.faq} ${css.faq}`} id="questions">
          <h2><Read>Questions, answered</Read></h2>
          <div>{FAQS.map(([question, answer]) => <details key={question}><summary><Read>{question}</Read><b aria-hidden="true" /></summary><p><Read>{answer}</Read></p></details>)}</div>
        </section>}
      </div>

      <aside className={css.side} aria-label={enrolled ? "Your progress" : "Enroll"}>
        <div className={css.card}>
          <div className={css.offer}>
            <p>{course.title}</p>
            {enrolled ? <p className={css.figure}>{completed}<small> of {lessons.length} lessons done</small></p> : <p className={css.figure}>{priceLabel}{before && <s><span className={room.srOnly}>Was </span>{before}</s>}{sale && <b className={css.save}>{sale.save}</b>}</p>}
            {enrolled ? <span className={css.track} aria-hidden="true"><i style={{ width: `${lessons.length ? completed / lessons.length * 100 : 0}%` }} /></span> : price > 0 && <p>One-time payment</p>}
            <PressButton href={cta.href} swap={cta.swap} tone="white" wide>{cta.label}</PressButton>
          </div>
          <ul>{includes.map((item) => <li key={item}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>{item}</li>)}</ul>
        </div>
      </aside>
    </div>

    <PublicFooter screen site={site} signedIn={Boolean(user)} />
  </main>;
}
