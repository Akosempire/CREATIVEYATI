// academy page words. edit copy here; price, lesson counts, lengths and lesson
// titles come from the published course so they can't drift from checkout.

export const HERO = {
  title: "Learn AI video creation. Start earning from it.",
  body: "The step-by-step recorded course that takes you from your first prompt to finished, paid-quality videos: realistic characters, AI video, editing, and how to get clients.",
  perks: ["Learn at your own pace, on your phone or laptop", "Certificate included", "Student community"],
  trust: "Taught by Idayat Ibrahim, an AI video creator who has worked with clients in the UK, Canada, Ghana and Nigeria.",
};

// the lesson count is added as the last fact
export const PROOF = [
  ["200,000+", "people reached in 30 days"],
  ["4 countries", "with clients: the UK, Canada, Ghana and Nigeria"],
  ["Canada", "students taught there as their AI video tutor"],
];

// photos for the "join" pill, only of students who agreed to be shown: { src, name }.
// until there are some, the pill shows the instructor and an empty place for the visitor.
export const STUDENT_FACES = [];
// a student total is only worth showing once it is a crowd
export const STUDENT_COUNT_FROM = 20;

export const REASONS = [
  ["From zero to a finished video.", "You don’t just generate clips. You learn to plan, create, edit and deliver a complete video."],
  ["Realistic, consistent characters.", "Keep the same face and outfit in every scene, the skill clients pay for."],
  ["Editing included.", "Full CapCut lessons, so your videos look professional, not AI-generated."],
  ["Built to earn.", "A monetization lesson on positioning your skill, finding opportunities and getting paid."],
  ["You’re never learning alone.", "Join the student community to share your progress, connect with other creators and ask me questions whenever you’re stuck."],
];

// matched to the course's own modules by title
export const MODULE_COPY = [
  { match: /capcut|editing/i, body: "Edit, add captions, sound and finish your videos for social media." },
  { match: /moneti[sz]/i, body: "How to position your skill, find opportunities and get paid." },
  { match: /resource|download/i, body: "Templates and guides to use while you create." },
  { match: /video creation|production/i, body: "Hyperrealistic characters, your AI video clone, voice cloning, UGC, brand content and 3D animated videos, step by step." },
];

export const AUDIENCE = [
  "Complete beginners who want a new skill that pays",
  "Content creators who want better, faster videos",
  "Freelancers who want to offer AI video services",
  "Business owners who want ads and brand videos without a film crew",
];

export const INSTRUCTOR = [
  "I’m Idayat Ibrahim, an AI video creator and AI tutor. I create AI commercials, UGC ads, product videos and story series for brands and businesses, with clients so far in the UK, Canada, Ghana and Nigeria. My content has reached over 200,000 people in 30 days, and I’ve trained students in Canada as their AI video tutor.",
  "Everything I use to create and earn is inside this course, step by step. If I could do it, you can too, and go even further.",
];

// real student reviews only: { quote, name, handle }. the section stays hidden while this is empty.
export const REVIEWS = [];

export const FAQS = [
  ["Do I need experience?", "No. The course starts from the basics and builds step by step."],
  ["Can I learn on my phone?", "Yes. All lessons are recorded, so you can watch on your phone or laptop, at your own pace."],
  ["Which tools do I need?", "The course shows you the tools step by step. Some AI tools have free plans; others need a paid subscription you buy separately."],
  ["Will this help me make money?", "The course teaches the skills clients pay for and includes a monetization lesson. Your results depend on the work you put in."],
  ["How do I get access?", "Click Enroll, pay, and your course opens in your dashboard straight away."],
  ["Do I get a certificate?", "Yes, after you finish the lessons, with a link anyone can use to verify it."],
  ["What if I get stuck or have questions?", "You get access to the student community, where you can ask me questions, share your progress and connect with other students."],
];

// product cards for what is not on sale yet. give one an href to make it live.
export const UPCOMING = [
  { title: "One-on-one mentorship", body: "Personal sessions with Idayat. Book a slot; sessions start once your booking is accepted." },
  { title: "Workflows and templates", body: "Ready-made systems to create faster." },
];

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// what the buyer gets, built from the published course
export function courseIncludes(course, stats, duration) {
  const resources = (course?.sections || []).filter((s) => /resource|download/i.test(s.title)).reduce((n, s) => n + s.lessons.length, 0);
  return {
    list: [
      stats.lessonCount ? `${plural(stats.lessonCount, "step-by-step lesson")}${duration ? ` (${duration} of video)` : ""}` : "Step-by-step recorded lessons",
      "Access to the student community: share your progress, connect with other students and ask Idayat your questions",
      "Full CapCut editing tutorials",
      "Monetization lesson",
      resources ? plural(resources, "downloadable resource") : "Downloadable resources",
      "A certificate with a public verification link",
      "Learn at your own pace, on phone or laptop",
    ],
    short: [stats.lessonCount ? plural(stats.lessonCount, "lesson") : "Recorded lessons", "CapCut editing", "Monetization", resources ? plural(resources, "resource") : "Resources", "Student community", "Certificate"],
  };
}
