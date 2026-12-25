// words for the cinematic academy page. facts, reasons and answers live in
// academy.js; prices and lessons come from the published course.

export const SCREEN = {
  brand: "AI Video Creator Academy",
  tagline: "Learn it. Make it. Get paid for it.",
  hero: ["Are you ready to make", "your first AI film?"],
  heroSub: "Create AI-powered videos, UGC content, and captivating micro-dramas. Bring your ideas to life, tell compelling stories, and turn your creativity into cinematic content.",
  glide: {
    title: ["From your first prompt to", "paid work."],
    groups: [
      { label: "What stops people", lines: ["No experience.", "No camera, no crew.", "No idea where to start."] },
      { label: "What you’ll be able to do", lines: ["Create realistic characters.", "Edit a video people finish.", "Find clients and get paid."] },
    ],
  },
  clients: "The person teaching you does this work for a living.",
  shelf: "Take the course off the shelf.",
  syllabus: "Every lesson, before you pay.",
  finder: "Not sure where you’d start?",
  certificate: "Finish the course and your name goes here.",
  pricing: "One price. Everything included.",
};

// the three laurels under the hero buttons. the student number is counted live;
// studentsFallback only shows if the count can't be read at that moment.
export const LAURELS = {
  studentsFallback: 22,
  students: "students taught",
  clients: ["15", "clients worked with"],
  earned: ["$12k", "made with AI video"],
};

// youtube links for people whose film can't be matched by its project title.
// paste a link and it plays there; empty means the showreel (or the photo) stands in.
export const FILM_LINKS = {
  "Fadel-rahman": "",
  instructor: "",
};

// films we hold a clean copy of, by youtube id: no subtitles, no closing card.
// /public/films/<name>.webm, .mp4 and .jpg (the still). background loops use it;
// "watch" buttons still open the full film on youtube, with its subtitles.
export const FILM_CLIPS = { GQRYmCE6Z98: "soqo" };

// short names for the book spines, matched to the module title
export const SPINES = [[/capcut|edit/i, "CapCut editing"], [/moneti[sz]/i, "Getting paid"], [/resource|download/i, "Resources"], [/video creation|production/i, "AI video creation"]];

// the course check: the last answer decides which module to begin with
export const CHECK = [
  { question: "Have you made an AI video before?", options: ["Not yet", "I’ve tried a few", "Yes, I make them often"] },
  { question: "What do you want most right now?", options: [
    { label: "Make realistic characters and scenes", match: "video creation|production" },
    { label: "Make my videos look professional", match: "capcut|edit" },
    { label: "Find clients and get paid", match: "moneti[sz]" },
  ] },
];
