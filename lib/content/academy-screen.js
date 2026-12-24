// words for the cinematic academy page. facts, reasons and answers live in
// academy.js; prices and lessons come from the published course.

export const SCREEN = {
  brand: "AI Video Creator Academy",
  monogram: "AV",
  tagline: "Learn it. Make it. Get paid for it.",
  hero: ["Are you ready to make", "your first AI film?"],
  glide: {
    title: ["From your first prompt to", "paid work."],
    groups: [
      { label: "What stops people", lines: ["No experience.", "No camera, no crew.", "No idea where to start."] },
      { label: "What you’ll be able to do", lines: ["Create realistic characters.", "Edit a video people finish.", "Find clients and get paid."] },
    ],
  },
  stats: "The person teaching you does this work for a living.",
  course: ["Open up new", "career possibilities", "from your phone or laptop."],
  syllabus: "Every lesson, before you pay.",
  finder: "Not sure where you’d start?",
  certificate: "Finish the course and your name goes here.",
  pricing: "One price. Everything included.",
};

// the course check: the last answer decides which module to begin with
export const CHECK = [
  { question: "Have you made an AI video before?", options: ["Not yet", "I’ve tried a few", "Yes, I make them often"] },
  { question: "What do you want most right now?", options: [
    { label: "Make realistic characters and scenes", match: "video creation|production" },
    { label: "Make my videos look professional", match: "capcut|edit" },
    { label: "Find clients and get paid", match: "moneti[sz]" },
  ] },
];
