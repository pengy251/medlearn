import { Check, ChevronDown, Play, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";
import { formatDuration, type CourseVideo, type VideoChapter } from "@/lib/videos";

type Props = {
  videos: CourseVideo[];
  chapters: VideoChapter[];
  currentId: string;
  watchedIds: string[];
  onSelect: (id: string) => void;
};

export function VideoPlaylist({ videos, chapters, currentId, watchedIds, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const currentChapterId = videos.find((v) => v.id === currentId)?.chapterId ?? null;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter((v) => v.title.toLowerCase().includes(q));
  }, [videos, query]);

  const watchedCount = watchedIds.length;
  const total = videos.length;
  const pct = total ? Math.round((watchedCount / total) * 100) : 0;

  const grouped = chapters.length > 0;
  const byChapter = new Map<string, CourseVideo[]>();
  if (grouped) {
    chapters.forEach((c) => byChapter.set(c.id, []));
    filtered.forEach((v) => {
      const key = v.chapterId ?? "__none__";
      if (!byChapter.has(key)) byChapter.set(key, []);
      byChapter.get(key)!.push(v);
    });
  }

  const toggle = (id: string) => setCollapsed((s) => ({ ...s, [id]: !s[id] }));

  return (
    <div className="flex h-full flex-col rounded-2xl border border-glass-border bg-card/60 backdrop-blur-sm">
      <div className="border-b border-glass-border/70 px-4 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">Playlist du cours</h2>
          <span className="text-xs text-muted-foreground">
            {watchedCount} / {total} vidéos
          </span>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-secondary/60">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-full border border-glass-border bg-background/40 px-3 py-1.5">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Rechercher une vidéo"
            aria-label="Rechercher une vidéo"
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">Aucune vidéo trouvée.</p>
        ) : grouped ? (
          chapters.map((chapter) => {
            const items = byChapter.get(chapter.id) ?? [];
            if (items.length === 0) return null;
            const isCollapsed =
              collapsed[chapter.id] ?? (currentChapterId ? chapter.id !== currentChapterId : false);
            return (
              <div key={chapter.id} className="mb-2">
                <button
                  type="button"
                  onClick={() => toggle(chapter.id)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:bg-secondary/60"
                >
                  <span>{chapter.title}</span>
                  <ChevronDown
                    className={cn("size-3.5 transition-transform", isCollapsed ? "-rotate-90" : "")}
                  />
                </button>
                {!isCollapsed && (
                  <ul className="mt-1 flex flex-col gap-1">
                    {items.map((v) => (
                      <PlaylistItem
                        key={v.id}
                        video={v}
                        current={v.id === currentId}
                        watched={watchedIds.includes(v.id)}
                        onSelect={onSelect}
                      />
                    ))}
                  </ul>
                )}
              </div>
            );
          })
        ) : (
          <ul className="flex flex-col gap-1">
            {filtered.map((v) => (
              <PlaylistItem
                key={v.id}
                video={v}
                current={v.id === currentId}
                watched={watchedIds.includes(v.id)}
                onSelect={onSelect}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function PlaylistItem({
  video,
  current,
  watched,
  onSelect,
}: {
  video: CourseVideo;
  current: boolean;
  watched: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(video.id)}
        aria-current={current ? "true" : undefined}
        className={cn(
          "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
          current
            ? "bg-primary/10 text-primary"
            : "text-foreground hover:bg-secondary/60",
        )}
      >
        <span
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium",
            current
              ? "bg-primary text-primary-foreground"
              : watched
                ? "bg-primary/15 text-primary"
                : "bg-secondary/70 text-muted-foreground",
          )}
          aria-hidden
        >
          {watched ? <Check className="size-3.5" /> : current ? <Play className="size-3.5" /> : video.order}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-xs font-medium",
              current ? "text-primary" : "text-foreground",
            )}
          >
            {video.title}
          </span>
          <span className="mt-0.5 block text-[10px] text-muted-foreground">
            {formatDuration(video.durationSeconds)}
          </span>
        </span>
      </button>
    </li>
  );
}