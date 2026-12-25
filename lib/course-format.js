export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (!total) return "";
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  if (minutes) return `${minutes} min`;
  return `${total}s`;
}

export function moduleDuration(lessons = []) {
  return lessons.reduce((sum, lesson) => sum + (Number(lesson?.durationSeconds) || 0), 0);
}

export function courseStats(sections = []) {
  const stats = { moduleCount: 0, lessonCount: 0, durationSeconds: 0 };
  for (const section of sections) {
    if (!section?.lessons?.length) continue;
    stats.moduleCount += 1;
    stats.lessonCount += section.lessons.length;
    stats.durationSeconds += moduleDuration(section.lessons);
  }
  return stats;
}

// the one course length every page shows: the recorded lessons added up, and
// the typed-in estimate only when no lesson has a length yet
export function courseLength(course) {
  return formatDuration(courseStats(course?.sections).durationSeconds) || course?.estimatedDuration || "";
}

// module names are typed in capitals in the admin; read them as titles
export function titleCase(text) {
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[\s:&/])([a-z])/g, (_, gap, letter) => gap + letter.toUpperCase()).replace(/\bAi\b/g, "AI").replace(/\bCapcut\b/g, "CapCut");
}

// ---- course description ----
// the admin box is plain text, so read the shape people type into it: "* item"
// (even several on one line) is a list, a short line without a full stop is a
// heading, and a list under "who is this for" is handed back on its own.
export function readDescription(text, title = "") {
  const plain = (value) => value.toLowerCase().replace(/\bthe\b|[^a-z0-9]/g, "");
  const blocks = [];
  let audience = [];
  for (const line of String(text || "").split(/\n+/).map((item) => item.trim()).filter(Boolean)) {
    const items = /^[*•-]\s/.test(line) || /\s[*•]\s/.test(line) ? line.split(/(?:^|\s)[*•]\s+|^-\s+/).map((item) => item.trim()).filter(Boolean) : null;
    const last = blocks.at(-1);
    if (items) {
      if (last?.kind === "list") last.items.push(...items);
      else blocks.push({ kind: "list", items });
    } else if (plain(line) === plain(title)) continue;
    else blocks.push({ kind: line.length <= 48 && (!/[.!,:;]$/.test(line) || /^(\S+\. ){1,3}\S+\.$/.test(line)) ? "heading" : "text", text: line });
  }
  for (let index = 1; index < blocks.length; index += 1) {
    if (blocks[index].kind === "list" && blocks[index - 1].kind === "heading" && /\bwho\b.*\bfor\b/i.test(blocks[index - 1].text)) {
      audience = blocks[index].items;
      blocks.splice(index - 1, 2);
      break;
    }
  }
  return { blocks, audience };
}
