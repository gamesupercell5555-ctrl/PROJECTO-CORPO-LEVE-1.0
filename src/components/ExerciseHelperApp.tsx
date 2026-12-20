import {
  ArrowLeft,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Gender } from "../data/media";
import { MEDIA } from "../data/media";
import type { QuizAnswers } from "../data/quizData";
import { BrandMark } from "./BrandMark";

type ExerciseCategory = "Todos" | "Aquecimento" | "Força" | "Cardio Leve" | "Alongamento";
type Intensity = "suave" | "equilibrado" | "ativo";

interface ExerciseItem {
  id: string;
  name: string;
  category: Exclude<ExerciseCategory, "Todos">;
  emoji: string;
  baseSeconds: number;
  repsHint: string;
  targetArea: string;
  steps: string[];
}

const EXERCISES: ExerciseItem[] = [
  {
    id: "march-spot",
    name: "Marcha no lugar",
    category: "Aquecimento",
    emoji: "🚶",
    baseSeconds: 45,
    repsHint: "Ritmo constante e respiração leve",
    targetArea: "Pernas e circulação",
    steps: [
      "Mantém as costas direitas e os ombros relaxados.",
      "Eleva os joelhos alternadamente até à altura confortável da anca.",
      "Balança os braços ao ritmo da passada.",
    ],
  },
  {
    id: "arm-circles",
    name: "Rotação suave de ombros",
    category: "Aquecimento",
    emoji: "🔄",
    baseSeconds: 30,
    repsHint: "15s para trás + 15s para a frente",
    targetArea: "Ombros e postura",
    steps: [
      "Afasta os pés à largura da anca.",
      "Desenha círculos amplos e lentos com os ombros.",
      "Inspira pelo nariz e solta o ar devagar.",
    ],
  },
  {
    id: "chair-squat",
    name: "Agachamento controlado",
    category: "Força",
    emoji: "🦵",
    baseSeconds: 45,
    repsHint: "10–14 repetições lentas",
    targetArea: "Glúteos e coxas",
    steps: [
      "Pés ligeiramente afastados e peito erguido.",
      "Leva a anca para trás como se fosses sentar numa cadeira.",
      "Sobe devagar pressionando os calcanhares no chão.",
    ],
  },
  {
    id: "wall-pushup",
    name: "Flexão inclinada ou na parede",
    category: "Força",
    emoji: "💪",
    baseSeconds: 40,
    repsHint: "8–12 repetições com controlo",
    targetArea: "Peito, braços e tronco",
    steps: [
      "Apoia as mãos na parede ou num banco firme à largura dos ombros.",
      "Aproxima o peito mantendo o corpo alinhado.",
      "Empurra suavemente até voltar à posição inicial.",
    ],
  },
  {
    id: "step-touch",
    name: "Passo lateral com braços",
    category: "Cardio Leve",
    emoji: "⚡",
    baseSeconds: 45,
    repsHint: "Mantém ritmo alegre e contínuo",
    targetArea: "Energia e resistência",
    steps: [
      "Dá um passo para a direita e junta o pé esquerdo.",
      "Repete para o lado esquerdo com movimento leve.",
      "Acompanha elevando e descendo os braços lateralmente.",
    ],
  },
  {
    id: "hamstring-stretch",
    name: "Alongamento posterior e lombar",
    category: "Alongamento",
    emoji: "🧘",
    baseSeconds: 40,
    repsHint: "Mantém sem dor e respira fundo",
    targetArea: "Costas e flexibilidade",
    steps: [
      "Com os joelhos ligeiramente fletidos, inclina o tronco à frente.",
      "Deixa os braços e o pescoço relaxarem.",
      "Mantém a respiração profunda e regressa desenrolando a coluna.",
    ],
  },
];

const INTENSITY_MULTIPLIER: Record<Intensity, number> = {
  suave: 0.8,
  equilibrado: 1.0,
  ativo: 1.3,
};

const REST_SECONDS = 15;
const COMPLETED_KEY = "projecto_corpo_leve_exercises_done_v1";

function playChime(freq = 660) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore if audio context unavailable
  }
}

interface ExerciseHelperAppProps {
  gender: Gender;
  answers: QuizAnswers;
  onBack: () => void;
}

export function ExerciseHelperApp({
  gender,
  answers,
  onBack,
}: ExerciseHelperAppProps) {
  const isMale = gender === "male";
  const heroPhoto = isMale ? MEDIA.maleWorkout : MEDIA.femaleYoga;

  const defaultIntensity: Intensity =
    answers.activityLevel === "high"
      ? "ativo"
      : answers.activityLevel === "moderate"
      ? "equilibrado"
      : "suave";

  const [intensity, setIntensity] = useState<Intensity>(defaultIntensity);
  const [category, setCategory] = useState<ExerciseCategory>("Todos");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [running, setRunning] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(COMPLETED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const filteredExercises = useMemo(() => {
    if (category === "Todos") return EXERCISES;
    return EXERCISES.filter((ex) => ex.category === category);
  }, [category]);

  const safeIndex = Math.min(activeIndex, filteredExercises.length - 1);
  const currentExercise = filteredExercises[safeIndex];

  const targetSeconds = useMemo(() => {
    if (isResting) return REST_SECONDS;
    return Math.max(
      20,
      Math.round((currentExercise.baseSeconds * INTENSITY_MULTIPLIER[intensity]) / 5) * 5
    );
  }, [currentExercise.baseSeconds, intensity, isResting]);

  const [secondsLeft, setSecondsLeft] = useState(targetSeconds);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setRunning(false);
    setSecondsLeft(targetSeconds);
  }, [targetSeconds, currentExercise.id, isResting]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore quota errors
    }
  }, [completedIds]);

  const markCompleted = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (!running) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!isResting) {
            playChime(740);
            markCompleted(currentExercise.id);
            if (safeIndex < filteredExercises.length - 1) {
              setIsResting(true);
              return REST_SECONDS;
            }
            setRunning(false);
            return 0;
          } else {
            playChime(587);
            setIsResting(false);
            setActiveIndex((i) => Math.min(filteredExercises.length - 1, i + 1));
            return 30;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [
    currentExercise.id,
    filteredExercises.length,
    isResting,
    running,
    safeIndex,
  ]);

  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.max(0, Math.min(1, secondsLeft / targetSeconds));
  const dashOffset = ringCircumference * (1 - ringProgress);
  const overallPct = Math.round((completedIds.length / EXERCISES.length) * 100);

  const handleSelectExercise = (idx: number) => {
    setIsResting(false);
    setRunning(false);
    setActiveIndex(idx);
  };

  const handleSkip = () => {
    if (isResting) {
      setIsResting(false);
      setActiveIndex((i) => Math.min(filteredExercises.length - 1, i + 1));
      return;
    }
    if (safeIndex < filteredExercises.length - 1) {
      setActiveIndex((i) => i + 1);
    } else {
      setActiveIndex(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      <header className="sticky top-12 z-20 border-b border-[#DCE8DE] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              onBack();
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-[#183325] transition-colors hover:bg-[#E8F5E9] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 text-[#238B45]" />
            <span>Plano Final</span>
          </button>

          <BrandMark subtle />

          <span className="font-mono text-xs font-semibold text-[#238B45] tabular-nums whitespace-nowrap shrink-0">
            {completedIds.length}/{EXERCISES.length}
          </span>
        </div>
      </header>

      <main className="animate-step-in mx-auto max-w-[1040px] px-4 py-8 sm:px-8 sm:py-10">
        {/* Intro header & progress bar */}
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
              Mini App · Auxílio de Exercícios
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#14532D] sm:text-4xl">
              O teu guia prático de movimento
            </h1>
            <p className="mt-1.5 text-sm text-[#718078]">
              Treino guiado em casa, ajustado à tua intensidade e sem
              equipamento obrigatório.
            </p>
          </div>

          {/* Intensity Switcher */}
          <div
            role="group"
            aria-label="Nível de intensidade"
            className="flex items-center gap-1 rounded-2xl bg-[#E8F5E9] p-1 shrink-0"
          >
            {(["suave", "equilibrado", "ativo"] as Intensity[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setIntensity(lvl)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                  intensity === lvl
                    ? "bg-[#238B45] text-white shadow-xs"
                    : "text-[#14532D] hover:bg-white/70"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Progress Overview Bar */}
        <div className="mb-7 rounded-2xl border border-[#DCE8DE] bg-white px-5 py-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-[#183325]">Progresso do treino de hoje</span>
            <span className="font-mono text-[#238B45] tabular-nums">
              {overallPct}% ({completedIds.length} de {EXERCISES.length})
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8F5E9]">
            <div
              className="h-full rounded-full bg-[#238B45] transition-[width] duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        {/* Active Guided Timer Card */}
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#DCE8DE] bg-white p-5 shadow-[0_20px_50px_-28px_rgba(20,83,45,0.2)] sm:p-7 lg:grid-cols-12">
          {/* Left visual + countdown ring */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F3FAF4] p-6 text-center lg:col-span-5">
            <div className="relative h-32 w-32">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={ringRadius}
                  fill="none"
                  stroke="#E8F5E9"
                  strokeWidth="9"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={ringRadius}
                  fill="none"
                  stroke={isResting ? "#43A66A" : "#238B45"}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-[#14532D] tabular-nums">
                  00:{String(secondsLeft).padStart(2, "0")}
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-[#718078] uppercase">
                  {isResting ? "Descanso" : "Ativo"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#238B45] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {secondsLeft === targetSeconds ? "Iniciar" : "Retomar"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(targetSeconds);
                }}
                aria-label="Reiniciar temporizador"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8DE] bg-white text-[#183325] hover:bg-[#E8F5E9]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleSkip}
                aria-label={isResting ? "Saltar descanso" : "Próximo exercício"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8DE] bg-white text-[#183325] hover:bg-[#E8F5E9]"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right exercise details + visual */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#238B45] uppercase">
                    {isResting
                      ? "Pausa breve para respirar"
                      : `${currentExercise.category} · ${currentExercise.targetArea}`}
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-semibold text-[#14532D] sm:text-3xl">
                    {isResting ? (
                      "Descansa e hidrata-te"
                    ) : (
                      <>
                        <span className="mr-2" aria-hidden="true">
                          {currentExercise.emoji}
                        </span>
                        {currentExercise.name}
                      </>
                    )}
                  </h2>
                  {!isResting && (
                    <p className="mt-1 text-sm text-[#718078]">
                      {currentExercise.repsHint}
                    </p>
                  )}
                </div>

                <div className="hidden h-18 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E8F5E9] sm:block">
                  <img
                    src={heroPhoto}
                    alt="Referência de treino"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>

              {isResting ? (
                <p className="mt-5 rounded-2xl bg-[#E8F5E9] p-4 text-sm leading-relaxed text-[#14532D]">
                  Aproveita para beber um gole de água e relaxar os ombros antes
                  de avançar para o próximo movimento.
                </p>
              ) : (
                <ol className="mt-5 space-y-2.5">
                  {currentExercise.steps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm text-[#183325]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F5E9] font-mono text-[11px] font-semibold text-[#238B45]">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {!isResting && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8F5E9] pt-4">
                <button
                  type="button"
                  onClick={() => toggleCompleted(currentExercise.id)}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    completedIds.includes(currentExercise.id)
                      ? "bg-[#E8F5E9] text-[#14532D]"
                      : "border border-[#238B45] text-[#238B45] hover:bg-[#238B45] hover:text-white"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completedIds.includes(currentExercise.id)
                    ? "Concluído"
                    : "Marcar como concluído"}
                </button>

                {completedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompletedIds([])}
                    className="text-xs text-[#718078] underline underline-offset-2 hover:text-[#14532D]"
                  >
                    Repor progresso
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-1">
          {(
            ["Todos", "Aquecimento", "Força", "Cardio Leve", "Alongamento"] as ExerciseCategory[]
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setActiveIndex(0);
                setIsResting(false);
                setRunning(false);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? "bg-[#238B45] text-white"
                  : "border border-[#DCE8DE] bg-white text-[#183325] hover:bg-[#E8F5E9]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Interactive Exercise List Cards */}
        <div className="mt-4 flex flex-col gap-3">
          {filteredExercises.map((ex, idx) => {
            const isActive = idx === safeIndex && !isResting;
            const isDone = completedIds.includes(ex.id);
            const dur = Math.max(
              20,
              Math.round((ex.baseSeconds * INTENSITY_MULTIPLIER[intensity]) / 5) * 5
            );

            return (
              <div
                key={ex.id}
                className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-3.5 transition-all sm:px-5 ${
                  isActive
                    ? "border-[#238B45] bg-[#E8F5E9]/70"
                    : "border-[#DCE8DE] hover:border-[#43A66A]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectExercise(idx)}
                  className="flex flex-1 items-center gap-3.5 text-left min-w-0"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3FAF4] text-2xl"
                  >
                    {ex.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-[#183325]">
                      {ex.name}
                    </p>
                    <p className="text-xs text-[#718078]">
                      {ex.category} · {dur}s · {ex.targetArea}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompleted(ex.id)}
                  aria-label={
                    isDone ? `Desmarcar ${ex.name}` : `Concluir ${ex.name}`
                  }
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    isDone
                      ? "border-[#238B45] bg-[#238B45] text-white"
                      : "border-[#C4D5C8] bg-white text-transparent hover:border-[#238B45]"
                  }`}
                >
                  <CheckCircle2 className="h-5 w-5" />
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
