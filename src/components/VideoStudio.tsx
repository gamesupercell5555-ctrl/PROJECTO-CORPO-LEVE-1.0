import {
  Captions,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AspectRatioMode, SceneItem } from "../data/commercial";
import { TOTAL_DURATION_SEC, formatTimecode } from "../data/commercial";

interface VideoStudioProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isPlaying: boolean;
  isExporting: boolean;
  exportProgress: number;
  currentTime: number;
  aspectRatio: AspectRatioMode;
  showSubtitles: boolean;
  isMuted: boolean;
  scenes: SceneItem[];
  hasVoice: boolean;
  narrationStatus: "idle" | "loading" | "ready" | "error";
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeek: (sec: number) => void;
  onAspectRatioChange: (mode: AspectRatioMode) => void;
  onToggleSubtitles: () => void;
  onToggleMute: () => void;
  onExportVideo: () => void;
  onRetryNarration: () => void;
}

export function VideoStudio({
  canvasRef,
  isPlaying,
  isExporting,
  exportProgress,
  currentTime,
  aspectRatio,
  showSubtitles,
  isMuted,
  scenes,
  hasVoice,
  narrationStatus,
  onTogglePlay,
  onRestart,
  onSeek,
  onAspectRatioChange,
  onToggleSubtitles,
  onToggleMute,
  onExportVideo,
  onRetryNarration,
}: VideoStudioProps) {
  const isPortrait = aspectRatio === "9:16";
  const activeScene =
    scenes.find((s) => currentTime >= s.startSec && currentTime < s.endSec) ??
    scenes[scenes.length - 1];

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isExporting) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * TOTAL_DURATION_SEC);
  };

  return (
    <section
      id="preview"
      className="mx-auto w-full max-w-[1200px] px-6 pt-10 pb-16 lg:px-10"
    >
      {/* Editorial Hero Header */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium tracking-[0.14em] text-[#4A5D54] uppercase">
            Filme Publicitário · 30 Segundos · Emagrecimento Saudável
          </p>
          <h1
            className="font-display text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[1.04] font-semibold tracking-tight text-[#111D18]"
            style={{ textWrap: "balance" }}
          >
            Projecto Corpo Leve
          </h1>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[#4A5D54]">
            Apresentação oficial de 30 segundos com direção visual em tons verdes,
            diversidade real, alimentação equilibrada, movimento acessível e
            narração profissional em português.
          </p>
        </div>

        {/* Clean interactive format selector */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Formato do vídeo"
            className="flex items-center gap-1 rounded-lg bg-[#ECF0EB] p-1"
          >
            <button
              type="button"
              onClick={() => onAspectRatioChange("16:9")}
              disabled={isExporting}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                aspectRatio === "16:9"
                  ? "bg-white text-[#111D18] shadow-xs"
                  : "text-[#4A5D54] hover:text-[#111D18]"
              }`}
            >
              16:9 Horizontal
            </button>
            <button
              type="button"
              onClick={() => onAspectRatioChange("9:16")}
              disabled={isExporting}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                aspectRatio === "9:16"
                  ? "bg-white text-[#111D18] shadow-xs"
                  : "text-[#4A5D54] hover:text-[#111D18]"
              }`}
            >
              9:16 Vertical
            </button>
          </div>
        </div>
      </div>

      {/* Main Broadcast Canvas Stage */}
      <div className="overflow-hidden rounded-xl border border-[#D8E0D6] bg-[#FFFFFF] shadow-[0_24px_60px_-30px_rgba(15,61,46,0.22)]">
        <div
          className={`relative flex w-full items-center justify-center bg-[#09261D] transition-all duration-300 ${
            isPortrait ? "py-6 sm:py-8" : ""
          }`}
        >
          <div
            className={`relative overflow-hidden bg-[#08241A] ${
              isPortrait
                ? "aspect-[9/16] w-[280px] sm:w-[340px] lg:w-[360px] rounded-md shadow-2xl"
                : "aspect-[16/9] w-full"
            }`}
          >
            <canvas
              ref={canvasRef}
              width={isPortrait ? 1080 : 1920}
              height={isPortrait ? 1920 : 1080}
              className="block h-full w-full cursor-pointer object-contain"
              onClick={isExporting ? undefined : onTogglePlay}
            />

            {/* Center Play Button Overlay when paused & not exporting */}
            {!isPlaying && !isExporting && (
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label="Reproduzir vídeo publicitário"
                className="group absolute inset-0 flex items-center justify-center bg-[#071F17]/28 transition-colors hover:bg-[#071F17]/18 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#C8A96A]"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0F3D2E]/92 text-[#F7F8F5] shadow-xl ring-1 ring-[#C8A96A]/60 transition-transform duration-200 group-hover:scale-105">
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </span>
              </button>
            )}

            {/* Export Encoding Overlay */}
            {isExporting && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#071F17]/82 px-6 text-center text-[#F7F8F5] backdrop-blur-[2px]">
                <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#C8A96A]" />
                <p className="font-display text-2xl font-semibold tracking-tight">
                  A exportar vídeo em tempo real
                </p>
                <p className="mt-1 text-sm text-[#D6E0D9]">
                  {formatTimecode(exportProgress * TOTAL_DURATION_SEC)} de 00:30 ·
                  Inclui narração e banda sonora
                </p>
                <div className="mt-5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full bg-[#C8A96A] transition-all duration-150"
                    style={{ width: `${Math.round(exportProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Studio Transport Controls Bar */}
        <div className="border-t border-[#D8E0D6] bg-[#FFFFFF] px-5 py-4 sm:px-6">
          {/* Interactive Scene-Marked Timeline Scrubber */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Linha do tempo do vídeo"
            aria-valuemin={0}
            aria-valuemax={TOTAL_DURATION_SEC}
            aria-valuenow={Math.round(currentTime * 10) / 10}
            onClick={handleTimelineClick}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") onSeek(Math.min(TOTAL_DURATION_SEC, currentTime + 1));
              if (e.key === "ArrowLeft") onSeek(Math.max(0, currentTime - 1));
            }}
            className="group relative mb-4 flex h-6 cursor-pointer items-center"
          >
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#E3E8E2]">
              <div
                className="h-full bg-[#0F3D2E] transition-[width] duration-75"
                style={{ width: `${(currentTime / TOTAL_DURATION_SEC) * 100}%` }}
              />
            </div>

            {/* Scene cut ticks */}
            {scenes.slice(1).map((scene) => (
              <span
                key={scene.id}
                aria-hidden="true"
                title={`${formatTimecode(scene.startSec)} — ${scene.title}`}
                className="pointer-events-none absolute h-3.5 w-[1.5px] -translate-x-1/2 bg-[#FFFFFF]/90"
                style={{ left: `${(scene.startSec / TOTAL_DURATION_SEC) * 100}%` }}
              />
            ))}

            {/* Playhead knob */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-[#0F3D2E] shadow-sm transition-transform group-hover:scale-125"
              style={{ left: `${(currentTime / TOTAL_DURATION_SEC) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left playback controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={isExporting}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F3D2E] px-4 text-xs font-medium text-[#F7F8F5] transition-colors hover:bg-[#1B5A44] whitespace-nowrap shrink-0 disabled:opacity-50"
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
                onClick={onRestart}
                disabled={isExporting}
                aria-label="Reiniciar do início"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8E0D6] text-[#111D18] transition-colors hover:bg-[#ECF0EB] shrink-0 disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <span className="ml-1 font-mono text-xs text-[#4A5D54] tabular-nums whitespace-nowrap shrink-0">
                {formatTimecode(currentTime)} / 00:30
              </span>

              <span className="hidden text-xs text-[#4A5D54] md:inline truncate max-w-[260px]">
                <span className="mx-2 text-[#B8C4BA]" aria-hidden="true">
                  ·
                </span>
                Cena {activeScene.order}: {activeScene.title}
              </span>
            </div>

            {/* Right audio, caption & export controls */}
            <div className="flex items-center gap-2">
              {narrationStatus === "loading" && (
                <span className="mr-2 hidden items-center gap-1.5 text-xs text-[#4A5D54] sm:inline-flex whitespace-nowrap shrink-0">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F3D2E]" />
                  A preparar voz em português
                </span>
              )}
              {narrationStatus === "error" && (
                <button
                  type="button"
                  onClick={onRetryNarration}
                  className="mr-2 text-xs font-medium text-[#8C3B2B] underline underline-offset-4 hover:text-[#6B2A1E] whitespace-nowrap shrink-0"
                >
                  Tentar voz novamente
                </button>
              )}

              <button
                type="button"
                onClick={onToggleSubtitles}
                aria-pressed={showSubtitles}
                aria-label={showSubtitles ? "Ocultar legendas" : "Mostrar legendas"}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showSubtitles
                    ? "border-[#0F3D2E]/30 bg-[#ECF0EB] text-[#0F3D2E]"
                    : "border-[#D8E0D6] text-[#4A5D54] hover:text-[#111D18]"
                }`}
              >
                <Captions className="h-4 w-4" />
                <span className="hidden sm:inline">Legendas</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={isMuted}
                aria-label={isMuted ? "Ativar som" : "Silenciar som"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8E0D6] text-[#111D18] transition-colors hover:bg-[#ECF0EB] shrink-0"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onExportVideo}
                disabled={isExporting}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#0F3D2E] px-4 text-xs font-medium text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#F7F8F5] whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {isExporting ? "A gravar..." : "Baixar vídeo"}
              </button>
            </div>
          </div>

          {/* Quiet single-line metadata summary */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#ECF0EB] pt-3 text-xs text-[#4A5D54]">
            <span>Resolução {isPortrait ? "1080×1920" : "1920×1080"}</span>
            <span aria-hidden="true">·</span>
            <span>30 quadros por segundo</span>
            <span aria-hidden="true">·</span>
            <span>{hasVoice ? "Narração em português pronta" : "Trilha sonora instrumental"}</span>
            <span aria-hidden="true">·</span>
            <span>Encerramento oficial em fundo verde</span>
          </div>
        </div>
      </div>
    </section>
  );
}
