import Image from "next/image";
import Link from "next/link";
import AcademyHeader from "@/Components/AcademyHeader";
import CourseCard from "@/Components/CourseCard";
import PublicFooter from "@/Components/PublicFooter";
import ShowcaseMedia from "@/Components/site/ShowcaseMedia";
import { AdminIcon } from "@/Components/Icons";
import { coursePrice, getPublicCourse, getPublishedCourses, getStudentCourseAccess } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/data/site";
import { getPublicSocialLinks } from "@/lib/data/social";
import { assignShowcase, clientItem, getShowcase } from "@/lib/data/showcase";
import { getStudentUser } from "@/lib/supabase/server";
import { courseLength, courseStats, formatDuration, moduleDuration } from "@/lib/course-format";
import { formatPrice } from "@/lib/money/format";
import { AUDIENCE, FAQS, HERO, INSTRUCTOR, MODULE_COPY, PROOF, REASONS, REVIEWS, UPCOMING, courseIncludes } from "@/lib/content/academy";
import "./academy.css";
import "./sales.css";

const origin = "https://aivideocreator.cv";
export const metadata = {
  title: { absolute: "Learn AI Video Creation | Idayat Ibrahim Academy" },
  description: "The step-by-step recorded course that takes you from your first prompt to finished, paid-quality AI videos: realistic characters, AI video, CapCut editing and how to get clients.",
  alternates: { canonical: `${origin}/academy` },
  openGraph: { title: "Learn AI video creation. Start earning from it.", description: "A step-by-step recorded course with Idayat Ibrahim: realistic characters, AI video, editing and how to get clients.", url: `${origin}/academy` },
};

function Enroll({ cta, small = "" }) {
  return <div className="as-enroll"><Link className="avc-button" href={cta.href}>{cta.label}</Link>{small && <small>{small}</small>}</div>;
}

export default async function AcademyPage() {
  const [site, socialLinks, courses, user, showcase] = await Promise.all([getSiteContent(), getPublicSocialLinks(), getPublishedCourses(), getStudentUser(), getShowcase()]);
  const listed = courses.find((item) => item.featured) || courses[0];
  const course = listed ? (await getPublicCourse(listed.slug)) || listed : null;
  const access = course && user ? await getStudentCourseAccess(course.id) : null;
  const enrolled = Boolean(access?.enrolled);
  const stage = assignShowcase(showcase, ["hero", "products", "social"]);

  const price = course ? coursePrice(course) : 0;
  const priceLabel = !course ? "" : price === 0 ? "Free" : formatPrice(price, course.currency);
  const cta = !course ? { label: "Ask about training", href: "/#contact" }
    : enrolled ? { label: "Continue learning", href: `/learn/${course.slug}` }
    : { label: price === 0 ? "Enroll for free" : `Enroll now – ${priceLabel}`, href: `/checkout/${course.id}` };
  const modules = (course?.sections || []).filter((section) => section.lessons.length);
  const stats = courseStats(modules);
  const includes = courseIncludes(course, stats, courseLength(course));
  const others = courses.filter((item) => item.id !== course?.id);
  const booking = site.bookingUrl || "/#contact";

  const structuredData = { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": `${origin}/#idayat-ibrahim`, name: "Idayat Ibrahim", url: `${origin}/about`, jobTitle: "AI Video Creator, AI Video Editor and AI Tutor", homeLocation: { "@type": "Country", name: "Nigeria" } },
    { "@type": "EducationalOrganization", "@id": `${origin}/academy#organization`, name: "AI VIDEO CREATOR Academy", alternateName: "Idayat Ibrahim Academy", url: `${origin}/academy`, founder: { "@id": `${origin}/#idayat-ibrahim` } },
    ...courses.map((item) => ({ "@type": "Course", "@id": `${origin}/courses/${item.slug}#course`, name: item.title, description: item.shortDescription || undefined, url: `${origin}/courses/${item.slug}`, provider: { "@id": `${origin}/academy#organization` }, offers: { "@type": "Offer", price: coursePrice(item) / 100, priceCurrency: item.currency, category: coursePrice(item) ? "Paid" : "Free", url: `${origin}/checkout/${item.id}` } })),
  ] };

  return <main className="public-page academy-scope academy-redesign as-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <AcademyHeader site={site} signedIn={Boolean(user)} cta={course ? { label: enrolled ? "Continue" : "Enroll", href: cta.href } : null} />

    <section className="as-hero" aria-labelledby="academy-heading">
      <h1 id="academy-heading">{HERO.title}</h1>
      <p className="as-lede">{HERO.body}</p>
      <Enroll cta={cta} />
      <ul className="as-perks">{HERO.perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
      <p className="as-trust">{HERO.trust}</p>
    </section>

    <section className="as-proof" aria-label="At a glance"><ul>
      {[...PROOF, [stats.lessonCount || "Recorded", stats.lessonCount ? "step-by-step lessons" : "step-by-step lessons, at your own pace"]].map(([big, small]) => <li key={small}><strong>{big}</strong><span>{small}</span></li>)}
    </ul></section>

    <section className="as-showcase" aria-label="Projects by Idayat Ibrahim">
      <div className="avc-hero-stage">
        <div className="avc-scene avc-scene-left"><ShowcaseMedia item={clientItem(stage.products)} fallbackSrc="/img4.png" fallbackAlt="A close-up product composition of a metallic control dial" showPlay={false} showCredit={false} /></div>
        <div className="avc-scene avc-scene-main"><ShowcaseMedia item={clientItem(stage.hero)} fallbackSrc="/img8.png" fallbackAlt="A cinematic fashion composition against a deep red background" priority showCredit={false} /></div>
        <div className="avc-scene avc-scene-right"><ShowcaseMedia item={clientItem(stage.social)} fallbackSrc="/img1.png" fallbackAlt="An editorial portrait exploring light, texture and styling" showPlay={false} showCredit={false} /></div>
      </div>
    </section>

    <section className="avc-section">
      <h2>Everything you need to start, in one place.</h2>
      <ul className="as-reasons">{REASONS.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ul>
      <Enroll cta={cta} />
    </section>

    {modules.length > 0 && <section className="avc-learning" id="curriculum"><div className="avc-section">
      <h2>What’s inside</h2>
      <ol className="as-modules">{modules.map((module, index) => {
        const length = formatDuration(moduleDuration(module.lessons));
        const copy = MODULE_COPY.find((item) => item.match.test(module.title))?.body || module.description;
        return <li key={module.id}>
          <p className="avc-label">Module {index + 1} · {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}{length ? ` · ${length}` : ""}</p>
          <h3>{module.title}</h3>
          {copy && <p>{copy}</p>}
          <ul>{module.lessons.map((lesson) => <li key={lesson.id}>{lesson.title}</li>)}</ul>
        </li>;
      })}</ol>
      <Enroll cta={cta} />
    </div></section>}

    <section className="avc-section as-split">
      <div><h2>What you get</h2>
        <ul className="as-checks">{includes.list.map((item) => <li key={item}><AdminIcon name="check" size={16} /><span>{item}</span></li>)}</ul>
        <Enroll cta={cta} />
      </div>
      <div><h2>Who it’s for</h2>
        <ul className="as-audience">{AUDIENCE.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>

    <section className="avc-section as-instructor" id="instructor">
      <div className="avc-about-image"><Image src="/idayat-ibrahim.jpg" alt="Idayat Ibrahim, AI video creator and Academy instructor" fill sizes="(max-width: 700px) 100vw, 420px" style={{ objectPosition: "50% 20%" }} /></div>
      <div><p className="avc-label">Meet your instructor</p><h2>Learn from someone who does this every day.</h2>
        {INSTRUCTOR.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Enroll cta={cta} />
      </div>
    </section>

    {REVIEWS.length > 0 && <section className="avc-section">
      <h2>What students say</h2>
      <ul className="as-reasons">{REVIEWS.map((review) => <li key={review.name}><p>{review.quote}</p><h3>{review.name}</h3>{review.handle && <p>{review.handle}</p>}</li>)}</ul>
    </section>}

    {course && <section className="avc-section" id="courses">
      <div className="as-price">
        <div><h2>{course.title}</h2><ul>{includes.short.map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div className="as-price-pay"><p><strong>{priceLabel}</strong>{price > 0 && <span>one-time payment</span>}</p>
          <Link className="avc-button" href={cta.href}>{enrolled ? cta.label : "Enroll now"}</Link>
        </div>
      </div>
    </section>}

    <section className="avc-section avc-faq" id="questions"><div><h2>Questions, answered.</h2><p>Have something else in mind?</p><Link className="avc-text-link" href="/#contact">Send a message</Link></div><div>{FAQS.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>

    <section className="avc-final as-final">
      <h2>Your first AI video is one lesson away.</h2>
      <Enroll cta={cta} />
      <p>Need a video for your brand instead? <a href={booking} {...(booking.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>Book a call.</a></p>
    </section>

    <section className="avc-section as-more">
      {others.length > 0 && <><h2>More courses</h2><div className="course-grid">{others.map((item) => <CourseCard key={item.id} course={item} />)}</div></>}
      <h2>Coming soon</h2>
      <ul className="as-upcoming">{UPCOMING.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.body}</p>{item.href && <Link className="avc-text-link" href={item.href}>Find out more</Link>}</li>)}</ul>
    </section>
    <PublicFooter site={site} socialLinks={socialLinks} />
  </main>;
}
