import { listVideos, publishedOnly } from "./course-repository";

export type VideoChapter = {
  id: string;
  title: string;
  order: number;
};

export type CourseVideo = {
  id: string;
  courseId: string;
  chapterId: string | null;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnail: string | null;
  durationSeconds: number;
  order: number;
};

/** Reads the SHARED course repository (seeded demo + local + overrides). */
export function getVideosForCourse(courseId: string): CourseVideo[] {
  return publishedOnly(listVideos(courseId)).map((v) => ({
    id: v.id,
    courseId: v.courseId,
    chapterId: v.chapter ? slugifyChapter(v.chapter) : null,
    title: v.title,
    description: v.description,
    videoUrl: v.videoUrl,
    thumbnail: v.thumbnail,
    durationSeconds: v.durationSeconds,
    order: v.order,
  }));
}

function slugifyChapter(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getChaptersForCourse(courseId: string): VideoChapter[] {
  const seen = new Map<string, VideoChapter>();
  for (const v of publishedOnly(listVideos(courseId))) {
    if (!v.chapter) continue;
    const id = slugifyChapter(v.chapter);
    if (!seen.has(id)) seen.set(id, { id, title: v.chapter, order: seen.size + 1 });
  }
  return Array.from(seen.values());
}

const WATCHED_KEY = "medlearn:videos-watched";
const CURRENT_KEY = "medlearn:videos-current";
const POSITION_KEY = "medlearn:videos-position";
const NOTES_KEY = "medlearn:videos-notes";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getWatchedIds(courseId: string): string[] {
  const map = readJson<Record<string, string[]>>(WATCHED_KEY, {});
  return map[courseId] ?? [];
}

export function markWatched(courseId: string, videoId: string) {
  const map = readJson<Record<string, string[]>>(WATCHED_KEY, {});
  const set = new Set(map[courseId] ?? []);
  set.add(videoId);
  map[courseId] = Array.from(set);
  writeJson(WATCHED_KEY, map);
}

export function getCurrentVideoId(courseId: string): string | null {
  const map = readJson<Record<string, string>>(CURRENT_KEY, {});
  return map[courseId] ?? null;
}

export function setCurrentVideoId(courseId: string, videoId: string) {
  const map = readJson<Record<string, string>>(CURRENT_KEY, {});
  map[courseId] = videoId;
  writeJson(CURRENT_KEY, map);
}

export function getVideoPosition(videoId: string): number {
  const map = readJson<Record<string, number>>(POSITION_KEY, {});
  return map[videoId] ?? 0;
}

export function saveVideoPosition(videoId: string, seconds: number) {
  const map = readJson<Record<string, number>>(POSITION_KEY, {});
  map[videoId] = seconds;
  writeJson(POSITION_KEY, map);
}

export function getVideoNote(videoId: string): string {
  const map = readJson<Record<string, string>>(NOTES_KEY, {});
  return map[videoId] ?? "";
}

export function saveVideoNote(videoId: string, text: string) {
  const map = readJson<Record<string, string>>(NOTES_KEY, {});
  map[videoId] = text;
  writeJson(NOTES_KEY, map);
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function formatDurationHuman(totalSeconds: number): string {
  const m = Math.max(1, Math.round(totalSeconds / 60));
  return `${m} min`;
}