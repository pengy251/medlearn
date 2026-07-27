import {
  Maximize,
  Minimize,
  Pause,
  PictureInPicture,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/videos";

type Props = {
  src: string;
  poster?: string | null;
  initialPosition?: number;
  onProgress?: (currentSeconds: number, durationSeconds: number) => void;
  onEnded?: () => void;
  className?: string;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({
  src,
  poster,
  initialPosition = 0,
  onProgress,
  onEnded,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setError(false);
    setLoading(true);
    const applyInit = () => {
      if (initialPosition > 0 && Number.isFinite(v.duration) && initialPosition < v.duration - 2) {
        v.currentTime = initialPosition;
      }
    };
    if (v.readyState >= 1) applyInit();
    else v.addEventListener("loadedmetadata", applyInit, { once: true });
    return () => v.removeEventListener("loadedmetadata", applyInit);
  }, [src, initialPosition]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setError(true));
    else v.pause();
  }, []);

  const seekBy = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min((v.duration || 0), v.currentTime + delta));
  }, []);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const changeSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const togglePip = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      const d = document as Document & {
        pictureInPictureElement?: Element | null;
        exitPictureInPicture?: () => Promise<void>;
      };
      const vp = v as HTMLVideoElement & { requestPictureInPicture?: () => Promise<PictureInPictureWindow> };
      if (d.pictureInPictureElement && d.exitPictureInPicture) await d.exitPictureInPicture();
      else if (vp.requestPictureInPicture) await vp.requestPictureInPicture();
    } catch {
      /* ignore */
    }
  };

  // Keyboard shortcuts scoped to the player
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target && (e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowLeft") {
        seekBy(-10);
      } else if (e.key === "ArrowRight") {
        seekBy(10);
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [togglePlay, seekBy]);

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-glass-border bg-black outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className,
      )}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        src={src}
        poster={poster ?? undefined}
        preload="metadata"
        className="aspect-video w-full bg-black"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setLoading(false);
        }}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onTimeUpdate={(e) => {
          const cur = e.currentTarget.currentTime;
          setCurrent(cur);
          onProgress?.(cur, e.currentTarget.duration || 0);
        }}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
        onError={() => {
          setError(true);
          setLoading(false);
        }}
        onClick={togglePlay}
      />

      {loading && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-white/80">
          Chargement de la vidéo…
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/70 text-center text-white">
          <p className="text-base font-semibold">Impossible de lire cette vidéo</p>
          <p className="text-sm text-white/70">Veuillez réessayer dans quelques instants.</p>
        </div>
      )}

      {/* Controls */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-3 pt-8 opacity-100 transition-opacity">
        <input
          type="range"
          aria-label="Progression"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          onChange={(e) => {
            const v = videoRef.current;
            if (!v) return;
            v.currentTime = Number(e.target.value);
          }}
          className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-primary"
        />
        <div className="flex flex-wrap items-center gap-2 text-white">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Lecture"}
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <button
            type="button"
            onClick={() => seekBy(-10)}
            aria-label="Reculer de 10 secondes"
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => seekBy(10)}
            aria-label="Avancer de 10 secondes"
            className="rounded-full p-1.5 hover:bg-white/10"
          >
            <RotateCw className="size-4" />
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Activer le son" : "Couper le son"}
              className="rounded-full p-1.5 hover:bg-white/10"
            >
              {muted || volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const val = Number(e.target.value);
                setVolume(val);
                if (videoRef.current) {
                  videoRef.current.volume = val;
                  videoRef.current.muted = val === 0;
                }
                setMuted(val === 0);
              }}
              className="hidden h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/25 accent-primary sm:block"
            />
          </div>
          <div className="text-xs tabular-nums text-white/80">
            {formatDuration(current)} / {formatDuration(duration)}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={changeSpeed}
              aria-label="Vitesse de lecture"
              className="rounded-full px-2 py-1 text-xs font-medium hover:bg-white/10"
            >
              {speed}x
            </button>
            <button
              type="button"
              onClick={togglePip}
              aria-label="Picture-in-picture"
              className="rounded-full p-1.5 hover:bg-white/10"
            >
              <PictureInPicture className="size-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Quitter le plein écran" : "Plein écran"}
              className="rounded-full p-1.5 hover:bg-white/10"
            >
              {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}