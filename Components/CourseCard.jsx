import Link from "next/link";
import Image from "next/image";
import { coursePrice, courseSale } from "@/lib/data/courses";
import { courseLength } from "@/lib/course-format";
import { formatPrice } from "@/lib/money/format";

export default function CourseCard({ course }) {
  const price = coursePrice(course), sale = courseSale(course);
  const meta = [courseLength(course), course.difficulty].filter(Boolean);
  return <article className="course-card">
    <Link href={`/courses/${course.slug}`}>
      {course.coverImageUrl ? <Image style={{objectPosition: `${course.coverFocalX ?? 50}% ${course.coverFocalY ?? 50}%`}} src={course.coverImageUrl} alt={`${course.title} cover`} width={640} height={360} sizes="(max-width: 767px) 90vw, (max-width: 1024px) 44vw, 30vw" unoptimized /> : <div className="course-cover-placeholder" aria-hidden="true">CREATE.<br/>YOUR NEXT CHAPTER.</div>}
      <div>
        <span>{course.category || course.difficulty}</span>
        <h2>{course.title}</h2>
        <p>{course.shortDescription}</p>
        {meta.length > 0 && <ul className="course-card-meta">{meta.map((item) => <li key={item}>{item}</li>)}</ul>}
        <div className="course-card-foot">
          <strong>{price === 0 ? "Free" : formatPrice(price, course.currency)}{sale && <> <s className="course-card-was"><span className="course-card-was-word">Was </span>{sale.was}</s></>}</strong>
          <span className="course-card-cta">{price === 0 ? "Start learning" : "Buy course"}<span aria-hidden="true"> →</span></span>
        </div>
      </div>
    </Link>
  </article>;
}
