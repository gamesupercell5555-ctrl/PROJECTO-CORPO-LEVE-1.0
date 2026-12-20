import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";

const ANALYSIS_STEPS = [
  "A analisar o teu perfil pessoal...",
  "A organizar as tuas preferências alimentares...",
  "A analisar a tua rotina diária...",
  "A identificar os teus principais desafios...",
  "A preparar sugestões de hábitos saudáveis...",
  "A organizar a tua experiência Corpo Leve...",
];

interface ProcessingScreenProps {
  onComplete: () => void;
}

export function ProcessingScreen({ onComplete }: ProcessingScreenProps) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const totalMs = 4600;
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / totalMs);
      // Gentle eased percentage
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setPercent(Math.round(eased * 100));

      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(onComplete, 420);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [onComplete]);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  const activeStepCount = Math.min(
    ANALYSIS_STEPS.length,
    Math.floor((percent / 100) * ANALYSIS_STEPS.length) + 1
  );

  return (
    <div className="min-h-screen bg-[#F3FAF4] flex flex-col">
      <header className="border-b border-[#DCE8DE] bg-white/90">
        <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-center px-5">
          <BrandMark subtle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-8">
        <div className="animate-step-in w-full rounded-3xl border border-[#DCE8DE] bg-white p-8 shadow-[0_24px_60px_-28px_rgba(20,83,45,0.2)] sm:p-10">
          {/* Circular green progress ring */}
          <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#E8F5E9"
                strokeWidth="10"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#238B45"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-100"
              />
            </svg>
            <span className="absolute font-mono text-3xl font-semibold text-[#14532D] tabular-nums">
              {percent}%
            </span>
          </div>

          <h1 className="font-display mt-7 text-2xl font-semibold tracking-tight text-[#14532D] sm:text-3xl">
            Estamos a preparar o teu Perfil Corpo Leve
          </h1>
          <p className="mx-auto mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#718078]">
            Estamos a organizar as tuas respostas para preparar uma experiência
            alinhada com os teus objetivos, hábitos e preferências.
          </p>

          <ul className="mt-8 space-y-3 text-left">
            {ANALYSIS_STEPS.map((label, idx) => {
              const done =
                percent === 100 || idx < activeStepCount - 1;
              const current = !done && idx === activeStepCount - 1;

              return (
                <li
                  key={label}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
                    done
                      ? "bg-[#E8F5E9]/70 text-[#14532D]"
                      : current
                      ? "bg-[#F3FAF4] font-medium text-[#183325]"
                      : "text-[#9AA89F]"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#238B45]" />
                  ) : current ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#238B45]" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-[#DCE8DE]" />
                  )}
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </div>
  );
}
