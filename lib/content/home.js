// homepage words, in one place. copy is the owner's own (nov 2026 brief).
// edit here; the layout picks it up.

export const HOME = {
  title: "Idayat Ibrahim | AI Video Creator for Brands",
  description: "Idayat Ibrahim is an AI video creator in Nigeria making product ads, UGC-style testimonials, brand films and story-led campaigns for brands, without a shoot.",
  headline: ["I make AI video ads", " for brands."],
  subhead: "I'm Idayat, an AI video creator in Nigeria. Product ads, UGC-style testimonials, brand films and story-led campaigns, made without a shoot.",
  badge: ["Based in Nigeria,", "working worldwide"],
};

export const SERVICES_PAGE = {
  title: "Services | Idayat Ibrahim, AI Video Creator",
  description: "AI commercials, serialised brand stories, product ads, UGC-style content, AI clone videos and editing, made without a shoot.",
  heading: ["What I make", " for brands."],
};

export const ABOUT_PAGE = {
  title: "About | Idayat Ibrahim, AI Video Creator",
  description: "Idayat Ibrahim is an AI video creator, editor and visual storyteller in Nigeria, working with brands worldwide.",
};

export const SERVICES = [
  { title: "AI commercials and brand films", body: "Concept-led films with creative direction, storyboards and full AI production." },
  { title: "Serialised brand stories", body: "A story told across 3 to 6 short episodes instead of one ad, for brands that want people coming back for the next one." },
  { title: "Product videos and ads", body: "Product-led visuals for launches and campaigns, in social formats." },
  { title: "UGC-style and social content", body: "Short-form AI UGC with a clear hook, purposeful pacing and a strong message." },
  { title: "AI clone and talking-head video", body: "I build your AI twin once, then you send a script and get a finished video back without sitting in front of a camera." },
  { title: "Editing and post-production", body: "Send me your raw footage and I'll cut it into something with a clear story: pacing, sound, colour and captions, delivered ready for the platform it's going on." },
];

// what clients said (spelling tidied, wording kept)
export const TESTIMONIALS = [
  { name: "FleetPoynt", role: "Client", quote: "Wow, this is interesting. I love it honestly. Good job, well done." },
  { name: "Qunita", role: "Client", quote: "Seen so beautiful. I love it, you need to come tutor me o." },
  { name: "Fadel-rahman", role: "Client", quote: "Maa shaa Allah, this is professional creative. Thank you so much, I love it." },
];

// the first few projects get the big case-study frames, the rest become shots
export const CASE_STUDY_COUNT = 6;
// projects whose homepage clip is our own file, not the youtube film. files are
// /public/films/<name>.webm and .mp4: silent, trimmed, no subtitles.
export const HOME_CLIPS = { "soqo-ai-powered-brand-film": "soqo" };
export const TESTIMONIAL_MS = 7000;
