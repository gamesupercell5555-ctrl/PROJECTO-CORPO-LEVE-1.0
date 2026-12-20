import { Download, Loader2, Mic, RotateCcw } from "lucide-react";
import {
  DEFAULT_NARRATION_SCRIPT,
  TONE_OPTIONS,
  VOICE_OPTIONS,
} from "../data/commercial";

interface NarrationSectionProps {
  script: string;
  voice: string;
  language: "pt-PT" | "pt-BR";
  toneId: string;
  musicLevel: number;
  voiceLevel: number;
  voiceDurationSec: number;
  narrationStatus: "idle" | "loading" | "ready" | "error";
  narrationError: string | null;
  audioDataUrl: string | null;
  onScriptChange: (text: string) => void;
  onVoiceChange: (voice: string) => void;
  onLanguageChange: (lang: "pt-PT" | "pt-BR") => void;
  onToneChange: (toneId: string) => void;
  onMusicLevelChange: (val: number) => void;
  onVoiceLevelChange: (val: number) => void;
  onGenerateNarration: () => void;
}

export function NarrationSection({
  script,
  voice,
  language,
  toneId,
  musicLevel,
  voiceLevel,
  voiceDurationSec,
  narrationStatus,
  narrationError,
  audioDataUrl,
  onScriptChange,
  onVoiceChange,
  onLanguageChange,
  onToneChange,
  onMusicLevelChange,
  onVoiceLevelChange,
  onGenerateNarration,
}: NarrationSectionProps) {
  return (
    <section
      id="narracao"
      className="mx-auto w-full max-w-[1200px] border-t border-[#D8E0D6] px-6 py-16 lg:px-10"
    >
      <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.14em] text-[#4A5D54] uppercase">
            Áudio & Locução
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111D18] sm:text-4xl">
            Estúdio de narração em português
          </h2>
        </div>
        {voiceDurationSec > 0 && (
          <p className="font-mono text-xs text-[#4A5D54] tabular-nums">
            Duração atual da locução: {voiceDurationSec.toFixed(1)}s
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Script Editor */}
        <div className="lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between">
            <label
              htmlFor="narration-script"
              className="text-sm font-medium text-[#111D18]"
            >
              Guião oficial da locução
            </label>
            <button
              type="button"
              onClick={() => onScriptChange(DEFAULT_NARRATION_SCRIPT)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5D54] transition-colors hover:text-[#0F3D2E] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar texto original
            </button>
          </div>

          <textarea
            id="narration-script"
            rows={7}
            maxLength={1400}
            value={script}
            onChange={(e) => onScriptChange(e.target.value)}
            className="w-full resize-y rounded-lg border border-[#D8E0D6] bg-white p-5 text-[15px] leading-[1.7] text-[#111D18] transition-colors focus:border-[#0F3D2E] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#4A5D54] tabular-nums">
              {script.length} / 1400 caracteres
            </span>

            <div className="flex flex-wrap items-center gap-3">
              {audioDataUrl && (
                <a
                  href={audioDataUrl}
                  download="projecto-corpo-leve-narracao.wav"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D8E0D6] px-4 text-xs font-medium text-[#111D18] transition-colors hover:bg-[#ECF0EB] whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descarregar WAV
                </a>
              )}

              <button
                type="button"
                onClick={onGenerateNarration}
                disabled={narrationStatus === "loading" || !script.trim()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F3D2E] px-5 text-xs font-medium text-[#F7F8F5] transition-colors hover:bg-[#1B5A44] whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {narrationStatus === "loading" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    A gerar locução...
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />
                    {narrationStatus === "ready" ? "Atualizar narração" : "Gerar narração"}
                  </>
                )}
              </button>
            </div>
          </div>

          {narrationError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#D9B5AC] bg-[#FAF2F0] px-4 py-3 text-sm text-[#7A2D1F]"
            >
              {narrationError}
            </p>
          )}
        </div>

        {/* Right: Voice & Audio Mix Controls */}
        <div className="flex flex-col gap-6 rounded-xl border border-[#D8E0D6] bg-white p-6 lg:col-span-5">
          <div>
            <span className="mb-2 block text-xs font-medium text-[#4A5D54]">
              Variante do português
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#ECF0EB] p-1">
              <button
                type="button"
                onClick={() => onLanguageChange("pt-PT")}
                className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  language === "pt-PT"
                    ? "bg-white text-[#111D18] shadow-xs"
                    : "text-[#4A5D54] hover:text-[#111D18]"
                }`}
              >
                Português Europeu
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange("pt-BR")}
                className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  language === "pt-BR"
                    ? "bg-white text-[#111D18] shadow-xs"
                    : "text-[#4A5D54] hover:text-[#111D18]"
                }`}
              >
                Português do Brasil
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="voice-select"
              className="mb-2 block text-xs font-medium text-[#4A5D54]"
            >
              Voz do narrador
            </label>
            <select
              id="voice-select"
              value={voice}
              onChange={(e) => onVoiceChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D8E0D6] bg-[#F6F7F4] px-3 text-sm text-[#111D18] focus:border-[#0F3D2E] focus:outline-none"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.profile}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tone-select"
              className="mb-2 block text-xs font-medium text-[#4A5D54]"
            >
              Tom de interpretação
            </label>
            <select
              id="tone-select"
              value={toneId}
              onChange={(e) => onToneChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D8E0D6] bg-[#F6F7F4] px-3 text-sm text-[#111D18] focus:border-[#0F3D2E] focus:outline-none"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4 border-t border-[#ECF0EB] pt-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="voice-vol" className="font-medium text-[#111D18]">
                  Volume da narração
                </label>
                <span className="font-mono text-[#4A5D54] tabular-nums">
                  {Math.round(voiceLevel * 100)}%
                </span>
              </div>
              <input
                id="voice-vol"
                type="range"
                min={0}
                max={1.2}
                step={0.05}
                value={voiceLevel}
                onChange={(e) => onVoiceLevelChange(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="music-vol" className="font-medium text-[#111D18]">
                  Volume da música de fundo
                </label>
                <span className="font-mono text-[#4A5D54] tabular-nums">
                  {Math.round(musicLevel * 100)}%
                </span>
              </div>
              <input
                id="music-vol"
                type="range"
                min={0}
                max={0.6}
                step={0.02}
                value={musicLevel}
                onChange={(e) => onMusicLevelChange(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>

          {audioDataUrl && (
            <div className="border-t border-[#ECF0EB] pt-4">
              <p className="mb-2 text-xs font-medium text-[#4A5D54]">
                Ouvir apenas a locução
              </p>
              <audio
                controls
                src={audioDataUrl}
                className="h-9 w-full"
                preload="metadata"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
