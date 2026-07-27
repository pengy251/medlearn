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

const SAMPLE = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

export const CHAPTERS_BY_COURSE: Record<string, VideoChapter[]> = {
  "syndrome-coronarien-aigu": [
    { id: "introduction", title: "Introduction", order: 1 },
    { id: "physiopathologie", title: "Physiopathologie", order: 2 },
    { id: "diagnostic", title: "Diagnostic et traitement", order: 3 },
  ],
};

export const VIDEOS_BY_COURSE: Record<string, CourseVideo[]> = {
  "syndrome-coronarien-aigu": [
    {
      id: "v-1",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "introduction",
      title: "Introduction au syndrome coronarien aigu",
      description: "Vue d'ensemble du SCA, épidémiologie et enjeux cliniques.",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 540,
      order: 1,
    },
    {
      id: "v-2",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "introduction",
      title: "Rappels anatomiques et vascularisation coronaire",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 720,
      order: 2,
    },
    {
      id: "v-3",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "physiopathologie",
      title: "Physiopathologie du syndrome coronarien aigu",
      description: "Rupture de plaque, thrombose et ischémie myocardique.",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 1080,
      order: 3,
    },
    {
      id: "v-4",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "physiopathologie",
      title: "Cascade ischémique et nécrose myocardique",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 660,
      order: 4,
    },
    {
      id: "v-5",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "physiopathologie",
      title: "Facteurs de risque et prévention",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 480,
      order: 5,
    },
    {
      id: "v-6",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "diagnostic",
      title: "Diagnostic clinique et ECG",
      description: "Lecture systématique de l'ECG dans le SCA.",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 900,
      order: 6,
    },
    {
      id: "v-7",
      courseId: "syndrome-coronarien-aigu",
      chapterId: "diagnostic",
      title: "Prise en charge thérapeutique",
      description: "Reperfusion, antiagrégants et suivi post-SCA.",
      videoUrl: SAMPLE,
      thumbnail: null,
      durationSeconds: 1200,
      order: 7,
    },
  ],
};

export function getVideosForCourse(courseId: string): CourseVideo[] {
  const list = VIDEOS_BY_COURSE[courseId] ?? [];
  return list.slice().sort((a, b) => a.order - b.order);
}

export function getChaptersForCourse(courseId: string): VideoChapter[] {
  const list = CHAPTERS_BY_COURSE[courseId] ?? [];
  return list.slice().sort((a, b) => a.order - b.order);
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