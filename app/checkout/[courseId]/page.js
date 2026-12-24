import { notFound, redirect } from "next/navigation";
import PublicHeader from "@/Components/PublicHeader";
import CheckoutForm from "@/Components/CheckoutForm";
import { getSiteContent } from "@/lib/data/site";
import { getPublicCourseById, coursePrice } from "@/lib/data/courses";
import { getStudentUser, createSupabaseServiceClient } from "@/lib/supabase/server";
import { courseLength, courseStats } from "@/lib/course-format";
import { courseIncludes } from "@/lib/content/academy";
export const metadata={title:"Complete your enrolment"};

export default async function CheckoutPage({params}) {
 const {courseId}=await params,user=await getStudentUser();
 const [course,site]=await Promise.all([getPublicCourseById(courseId),getSiteContent()]);
 if(!course)notFound();
 const price=coursePrice(course);
 // free courses keep the verified sign-up; paid ones open the account right here
 if(!user&&price===0)redirect("/register?next="+encodeURIComponent("/checkout/"+courseId));
 const service=user?createSupabaseServiceClient():null;
 const {data:enrolment}=service?await service.from("enrolments").select("id").eq("student_id",user.id).eq("course_id",course.id).eq("active",true).maybeSingle():{data:null};
 if(enrolment)redirect("/learn/"+course.slug);
 const modules=course.sections||[],stats=courseStats(modules);
 return <main className="public-page reference-checkout"><PublicHeader screen site={site} signedIn={Boolean(user)}/>
  <CheckoutForm courseId={course.id} email={user?.email||""} guest={!user} verified={!user||Boolean(user.email_confirmed_at)} includes={courseIncludes(course,stats,courseLength(course)).short}
    currency={course.currency} amountMinor={price} isFree={price===0}
    course={{title:course.title,slug:course.slug,coverImageUrl:course.coverImageUrl,coverFocalX:course.coverFocalX,coverFocalY:course.coverFocalY,priceMinor:course.priceMinor,moduleCount:stats.moduleCount,lessonCount:stats.lessonCount}}/>
 </main>;
}
