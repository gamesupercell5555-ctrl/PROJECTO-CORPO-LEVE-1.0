import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { MEDIA } from "../data/media";
import { BrandMark } from "./BrandMark";

interface LandingScreenProps {
  hasSavedProgress: boolean;
  savedQuestionNumber: number;
  onStartQuiz: () => void;
  onResumeQuiz: () => void;
}

export function LandingScreen({
  hasSavedProgress,
  savedQuestionNumber,
  onStartQuiz,
  onResumeQuiz,
}: LandingScreenProps) {
  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      {/* Simple focused header */}
      <header className="border-b border-[#DCE8DE] bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-6 px-5 sm:px-8">
          <BrandMark />
          <button
            type="button"
            onClick={onStartQuiz}
            className="h-10 rounded-full bg-[#238B45] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
          >
            Iniciar Questionário
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Clear motivational invitation */}
          <div className="animate-step-in flex flex-col justify-center lg:col-span-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
              Avaliação Personalizada · Emagrecimento Saudável
            </p>

            <h1
              className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.03] font-semibold tracking-tight text-[#14532D]"
              style={{ textWrap: "balance" }}
            >
              Começa hoje a cuidar melhor de ti!
            </h1>

            <p className="mt-5 max-w-[50ch] text-base leading-[1.68] text-[#718078] sm:text-lg">
              Descobre uma forma mais equilibrada de cuidar da tua alimentação,
              desenvolver hábitos saudáveis e melhorar a tua rotina.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStartQuiz}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#238B45] px-7 text-sm font-semibold tracking-wide text-white shadow-[0_14px_30px_-14px_rgba(35,139,69,0.55)] transition-all hover:bg-[#14532D] hover:shadow-[0_18px_36px_-14px_rgba(20,83,45,0.6)] active:scale-[0.99] whitespace-nowrap shrink-0"
              >
                COMEÇAR O MEU QUESTIONÁRIO
                <ArrowRight className="h-4 w-4" />
              </button>

              {hasSavedProgress && (
                <button
                  type="button"
                  onClick={onResumeQuiz}
                  className="inline-flex h-14 items-center justify-center rounded-2xl border border-[#238B45]/30 bg-white px-5 text-sm font-medium text-[#14532D] transition-colors hover:bg-[#E8F5E9] whitespace-nowrap shrink-0"
                >
                  Retomar (Pergunta {String(savedQuestionNumber).padStart(2, "0")})
                </button>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-[#718078]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#238B45]" />
                Cerca de 3 minutos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#238B45]" />
                26 perguntas guiadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#238B45]" />
                Sem registo obrigatório
              </span>
            </div>
          </div>

          {/* Right: Editorial wellness photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-3xl border border-[#DCE8DE] bg-white shadow-[0_24px_60px_-28px_rgba(20,83,45,0.22)] sm:min-h-[420px]">
              <img
                src={MEDIA.heroCommunity}
                alt="Homens e mulheres a caminhar juntos ao ar livre num parque verde"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#14532D]/82 via-[#14532D]/32 to-transparent p-6 sm:p-7">
                <p className="text-xs font-medium tracking-[0.12em] text-[#E8F5E9] uppercase">
                  Pequenas mudanças. Grandes conquistas.
                </p>
                <p className="mt-1 text-sm font-medium text-white sm:text-base">
                  Experiência adaptada ao teu perfil, à tua rotina e aos teus
                  objetivos pessoais.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet 3-step explanation below hero */}
        <section className="mt-14 grid grid-cols-1 gap-5 border-t border-[#DCE8DE] pt-10 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(20,83,45,0.16)]">
            <p className="font-mono text-xs font-medium text-[#238B45] tabular-nums">
              01.
            </p>
            <h2 className="mt-2 text-base font-semibold text-[#183325]">
              Responde ao teu ritmo
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#718078]">
              Perguntas claras sobre perfil, alimentação, movimento e descanso —
              uma de cada vez, no telemóvel ou computador.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(20,83,45,0.16)]">
            <p className="font-mono text-xs font-medium text-[#238B45] tabular-nums">
              02.
            </p>
            <h2 className="mt-2 text-base font-semibold text-[#183325]">
              Recebe o teu perfil personalizado
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#718078]">
              Analisamos cada escolha para destacar prioridades realistas em
              hidratação, alimentação equilibrada e rotina ativa.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-[0_6px_20px_-14px_rgba(20,83,45,0.16)]">
            <p className="font-mono text-xs font-medium text-[#238B45] tabular-nums">
              03.
            </p>
            <h2 className="mt-2 text-base font-semibold text-[#183325]">
              Ouve a tua mensagem motivacional
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#718078]">
              No final, apresentamos o teu vídeo personalizado com voz feminina
              natural e legendas sincronizadas.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
