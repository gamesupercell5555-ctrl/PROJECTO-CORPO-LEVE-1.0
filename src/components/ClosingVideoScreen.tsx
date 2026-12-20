import {
  ArrowRight,
  Captions,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommercialAudioEngine } from "../audio/ambientScore";
import type { Gender } from "../data/media";
import { CLOSING_NARRATIONS, getVideoFramesForGender } from "../data/media";
import {
  buildTimedCues,
  renderClosingVideoFrame,
} from "../video/closingRenderer";
import { BrandMark } from "./BrandMark";

interface ClosingVideoScreenProps {
  gender: Gender;
  cachedAudioBase64: string | null;
  narrationStatus: "idle" | "loading" | "ready" | "error";
  narrationError: string | null;
  onRetryNarration: () => void;
  onContinueFinal: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function ClosingVideoScreen({
  gender,
  cachedAudioBase64,
  narrationStatus,
  narrationError,
  onRetryNarration,
  onContinueFinal,
}: ClosingVideoScreenProps) {
  const isMale = gender === "male";
  const narrationScript = CLOSING_NARRATIONS[gender];
  const frames = useMemo(() => getVideoFramesForGender(gender), [gender]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const audioRef = useRef<CommercialAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const playStartPerfRef = useRef(0);
  const playStartOffsetRef = useRef(0);
  const currentTimeRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [voiceDurationSec, setVoiceDurationSec] = useState(0);
  const [audioDecoded, setAudioDecoded] = useState(false);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);

  if (!audioRef.current) {
    audioRef.current = new CommercialAudioEngine();
  }

  // Total duration adapts gracefully to the real female narration audio + intro & green logo outro
  const totalDurationSec = useMemo(() => {
    if (voiceDurationSec > 5) {
      return Math.max(30, Math.min(60, Math.round((voiceDurationSec + 5.6) * 10) / 10));
    }
    return 38.0;
  }, [voiceDurationSec]);

  const cues = useMemo(() => {
    const endSpeech =
      voiceDurationSec > 5
        ? 0.35 + voiceDurationSec
        : Math.max(20, totalDurationSec - 5.2);
    return buildTimedCues(narrationScript, 0.35, endSpeech);
  }, [narrationScript, totalDurationSec, voiceDurationSec]);

  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      renderClosingVideoFrame(ctx, canvas.width, canvas.height, {
        timeSec,
        totalDurationSec,
        frames,
        cues,
        images: imagesRef.current,
        showSubtitles,
        isMale,
      });
    },
    [cues, frames, isMale, showSubtitles, totalDurationSec]
  );

  // Decode Gemini TTS female-voiced WAV audio whenever received
  useEffect(() => {
    if (!cachedAudioBase64 || !audioRef.current) return;
    let active = true;
    void audioRef.current
      .loadVoiceBase64(cachedAudioBase64)
      .then((dur) => {
        if (!active) return;
        setVoiceDurationSec(dur);
        setAudioDecoded(true);
      })
      .catch(() => {
        if (!active) return;
        setAudioDecoded(false);
      });
    return () => {
      active = false;
    };
  }, [cachedAudioBase64]);

  // Preload gender-specific scene imagery & fonts
  useEffect(() => {
    let mounted = true;
    const urls = frames.map((f) => f.imageUrl).filter((u): u is string => Boolean(u));
    urls.forEach((url) => {
      if (imagesRef.current[url]) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (mounted) drawFrame(currentTimeRef.current);
      };
      img.src = url;
      imagesRef.current[url] = img;
    });
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (mounted) drawFrame(currentTimeRef.current);
      });
    }
    return () => {
      mounted = false;
    };
  }, [drawFrame, frames]);

  useEffect(() => {
    if (!isPlaying) drawFrame(currentTimeRef.current);
  }, [drawFrame, isPlaying, showSubtitles]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioRef.current?.dispose();
    };
  }, []);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioRef.current?.stop();
    setIsPlaying(false);
  }, []);

  const playFrom = useCallback(
    (offsetSec: number) => {
      const startAt = offsetSec >= totalDurationSec - 0.1 ? 0 : offsetSec;
      currentTimeRef.current = startAt;
      setCurrentTime(startAt);
      setHasStarted(true);
      playStartOffsetRef.current = startAt;
      playStartPerfRef.current = performance.now();

      audioRef.current?.setVoiceLevel(volume);
      audioRef.current?.setMusicLevel(0.2 * volume);
      audioRef.current?.setMuted(isMuted);
      audioRef.current?.start(startAt, totalDurationSec);
      setIsPlaying(true);

      const tick = (now: number) => {
        const elapsed = (now - playStartPerfRef.current) / 1000;
        const next = Math.min(totalDurationSec, playStartOffsetRef.current + elapsed);
        currentTimeRef.current = next;
        setCurrentTime(next);
        drawFrame(next);

        if (next >= totalDurationSec) {
          stop();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    },
    [drawFrame, isMuted, stop, totalDurationSec, volume]
  );

  const handleTogglePlay = () => {
    if (isPlaying) stop();
    else playFrom(currentTimeRef.current);
  };

  const handleRestart = () => {
    stop();
    playFrom(0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const target = ratio * totalDurationSec;
    const wasPlaying = isPlaying;
    stop();
    currentTimeRef.current = target;
    setCurrentTime(target);
    drawFrame(target);
    if (wasPlaying) playFrom(target);
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    const muted = v <= 0.01;
    setIsMuted(muted);
    audioRef.current?.setMuted(muted);
    audioRef.current?.setVoiceLevel(v);
    audioRef.current?.setMusicLevel(0.2 * v);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current?.setMuted(next);
  };

  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      <header className="border-b border-[#DCE8DE] bg-white/90">
        <div className="mx-auto flex h-16 max-w-[1060px] items-center justify-center px-5">
          <BrandMark subtle />
        </div>
      </header>

      <main className="animate-step-in mx-auto max-w-[1020px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-7 text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
            Mensagem Motivacional · {isMale ? "Versão Masculina" : "Versão Feminina"}
          </p>
          <h1 className="font-display mt-2 text-[clamp(2rem,4vw,3.1rem)] leading-tight font-semibold text-[#14532D]">
            {isMale
              ? "Uma mensagem preparada para ti"
              : "Uma mensagem especial para ti"}
          </h1>
          <p className="mx-auto mt-2 max-w-[54ch] text-sm text-[#718078] sm:text-base">
            Pressiona reproduzir para assistir ao teu vídeo motivacional com voz
            feminina natural e música instrumental suave.
          </p>
        </div>

        {/* Real HTML5 Canvas Video Player */}
        <div className="overflow-hidden rounded-3xl border border-[#DCE8DE] bg-white shadow-[0_24px_60px_-28px_rgba(20,83,45,0.28)]">
          <div className="relative aspect-[16/9] w-full bg-[#14532D]">
            <canvas
              ref={canvasRef}
              width={1920}
              height={1080}
              onClick={handleTogglePlay}
              className="block h-full w-full cursor-pointer object-cover"
            />

            {/* Initial prominent overlay: "OUVIR A MINHA MENSAGEM" */}
            {!hasStarted && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B331B]/45 px-4 text-center backdrop-blur-[1px]">
                <button
                  type="button"
                  onClick={() => playFrom(0)}
                  className="inline-flex h-15 items-center gap-3 rounded-full bg-[#238B45] px-8 text-sm font-semibold tracking-wide text-white shadow-2xl ring-2 ring-white/40 transition-transform duration-200 hover:scale-[1.03] hover:bg-[#14532D]"
                >
                  <Play className="h-5 w-5 fill-current" />
                  OUVIR A MINHA MENSAGEM
                </button>
                <p className="mt-3 text-xs font-medium text-[#E8F5E9]">
                  {narrationStatus === "loading"
                    ? "A preparar narração em português..."
                    : audioDecoded
                    ? "Voz feminina em português pronta"
                    : "Música suave pronta"}
                </p>
              </div>
            )}

            {/* Paused after start overlay */}
            {hasStarted && !isPlaying && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Retomar reprodução"
                className="absolute inset-0 flex items-center justify-center bg-[#0B331B]/30 transition-colors hover:bg-[#0B331B]/20"
              >
                <span className="flex h-18 w-18 items-center justify-center rounded-full bg-[#238B45]/95 text-white shadow-xl ring-2 ring-white/50">
                  <Play className="ml-1 h-7 w-7 fill-current" />
                </span>
              </button>
            )}
          </div>

          {/* Transport Bar */}
          <div className="border-t border-[#DCE8DE] bg-white px-5 py-4 sm:px-6">
            {/* Progress Scrubber */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Progresso do vídeo"
              aria-valuemin={0}
              aria-valuemax={Math.round(totalDurationSec)}
              aria-valuenow={Math.round(currentTime)}
              onClick={handleSeek}
              className="group relative mb-4 flex h-5 cursor-pointer items-center"
            >
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8F5E9]">
                <div
                  className="h-full bg-[#238B45] transition-[width] duration-75"
                  style={{ width: `${(currentTime / totalDurationSec) * 100}%` }}
                />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-[#238B45] shadow-sm"
                style={{ left: `${(currentTime / totalDurationSec) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#238B45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Reproduzir
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Repetir vídeo"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE8DE] text-[#183325] transition-colors hover:bg-[#E8F5E9] shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <span className="font-mono text-xs text-[#718078] tabular-nums whitespace-nowrap shrink-0">
                  {formatClock(currentTime)} / {formatClock(totalDurationSec)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubtitles((v) => !v)}
                  aria-pressed={showSubtitles}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showSubtitles
                      ? "border-[#238B45]/40 bg-[#E8F5E9] text-[#14532D]"
                      : "border-[#DCE8DE] text-[#718078]"
                  }`}
                >
                  <Captions className="h-4 w-4" />
                  <span className="hidden sm:inline">Legendas</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? "Ativar som" : "Silenciar"}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE8DE] text-[#183325] hover:bg-[#E8F5E9] shrink-0"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    aria-label="Volume"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="pcl-slider hidden w-24 sm:block"
                  />
                </div>
              </div>
            </div>

            {narrationStatus === "loading" && (
              <p className="mt-3 flex items-center gap-2 text-xs text-[#718078]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#238B45]" />
                A gerar narração feminina natural em português...
              </p>
            )}

            {narrationStatus === "error" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF2F0] px-4 py-2.5 text-xs text-[#7A2D1F]">
                <span>
                  {narrationError ||
                    "Não foi possível carregar o ficheiro de voz neste momento."}
                </span>
                <button
                  type="button"
                  onClick={onRetryNarration}
                  className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  Tentar novamente
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Continue to final screen */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              stop();
              onContinueFinal();
            }}
            className="inline-flex h-14 items-center gap-2.5 rounded-2xl bg-[#238B45] px-8 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(35,139,69,0.55)] transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
          >
            CONTINUAR
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
