import { COVERS, shareCard } from "@/lib/content/share";
import { notFound } from "next/navigation";
import PublicHeader from "@/Components/PublicHeader";
import PublicFooter from "@/Components/PublicFooter";
import CourseOverview from "@/Components/CourseOverview";
import { getSiteContent } from "@/lib/data/site";
import { getPublicCourse, getStudentCourseAccess, coursePrice } from "@/lib/data/courses";
import { formatPrice } from "@/lib/money/format";
import { getPublicSocialLinks } from "@/lib/data/social";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const course = await getPublicCourse(slug);
  if (!course) return {};
  const title = course.seoTitle || course.title, description = course.seoDescription || course.shortDescription, cover = course.ogImageUrl || course.coverImageUrl;
  return { title, description, ...shareCard({ title, description, url: `https://aivideocreator.cv/courses/${slug}`, image: cover ? { url: cover, alt: course.title } : COVERS.academy }) };
}

export default async function CoursePage({ params }) {
  const { slug } = await params;
  const [course, site, socialLinks] = await Promise.all([getPublicCourse(slug), getSiteContent(), getPublicSocialLinks()]);
  if (!course) notFound();
  const price = coursePrice(course);
  const access = await getStudentCourseAccess(course.id);
  const priceLabel = price === 0 ? "Free" : formatPrice(price, course.currency);
  return <main className="public-page"><PublicHeader screen site={site} cta={access?.enrolled ? { label: "Continue", href: `/learn/${course.slug}` } : { label: "Enroll", href: `/checkout/${course.id}` }} />
    <CourseOverview course={course} price={price} priceLabel={priceLabel} instructorName={site.creatorName} access={access} />
  <PublicFooter screen site={site} socialLinks={socialLinks} /></main>;
}
