import {
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { OFFICIAL_CONTACTS } from "../data/contact";
import type { Gender } from "../data/media";
import { getContextualImage } from "../data/media";
import type { PersonalizedProfile } from "../utils/personalization";
import { BrandMark } from "./BrandMark";

interface FinalScreenProps {
  gender: Gender;
  profile: PersonalizedProfile;
  onOpenExercises: () => void;
  onReplayVideo: () => void;
  onRestartAll: () => void;
}

export function FinalScreen({
  gender,
  profile,
  onOpenExercises,
  onReplayVideo,
  onRestartAll,
}: FinalScreenProps) {
  const isMale = gender === "male";
  const visualPhoto = getContextualImage("walk", gender);

  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      <header className="border-b border-[#DCE8DE] bg-white/90">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-center px-5">
          <BrandMark subtle />
        </div>
      </header>

      <main className="animate-step-in mx-auto max-w-[1080px] px-5 py-10 sm:px-8 sm:py-16">
        {/* Top editorial confirmation card */}
        <div className="grid grid-cols-1 items-stretch gap-8 rounded-3xl border border-[#DCE8DE] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(20,83,45,0.22)] sm:p-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
              Projecto Corpo Leve
            </p>
            <h1
              className="font-display mt-2 text-[clamp(2.1rem,4.2vw,3.3rem)] leading-[1.06] font-semibold text-[#14532D]"
              style={{ textWrap: "balance" }}
            >
              {isMale
                ? "O teu plano Corpo Leve está preparado!"
                : "A tua jornada Corpo Leve começa agora!"}
            </h1>
            <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-[#718078] sm:text-base">
              As tuas respostas foram organizadas e a tua experiência
              personalizada está pronta para o próximo passo.
            </p>

            <p className="mt-5 rounded-2xl bg-[#E8F5E9] px-5 py-4 text-sm font-medium leading-relaxed text-[#14532D]">
              Pequenas mudanças, grandes conquistas. Começa ao teu ritmo e
              constrói uma rotina mais saudável.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[240px] overflow-hidden rounded-2xl bg-[#E8F5E9]">
              <img
                src={visualPhoto}
                alt={
                  isMale
                    ? "Homem a caminhar ao ar livre"
                    : "Mulher a caminhar ao ar livre"
                }
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Two core deliverable cards */}
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="rounded-3xl border border-[#DCE8DE] bg-white p-7 shadow-[0_12px_30px_-20px_rgba(20,83,45,0.18)] sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#238B45]">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-semibold text-[#14532D]">
              TEU E-BOOK
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#718078]">
              O teu guia de hábitos saudáveis, alimentação equilibrada e
              orientações práticas.
            </p>
            <ul className="mt-5 space-y-2.5 border-t border-[#E8F5E9] pt-4 text-sm text-[#183325]">
              {profile.ebookHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#238B45]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-3xl border border-[#DCE8DE] bg-white p-7 shadow-[0_12px_30px_-20px_rgba(20,83,45,0.18)] sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#238B45]">
              <CalendarCheck2 className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-semibold text-[#14532D]">
              TUA ROTINA
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#718078]">
              Uma organização inicial de hábitos e atividades baseada nas tuas
              preferências e disponibilidade.
            </p>
            <ul className="mt-5 space-y-3 border-t border-[#E8F5E9] pt-4 text-sm">
              {profile.dailyRoutineOutline.map((slot) => (
                <li key={slot.period} className="flex gap-3">
                  <span className="w-24 shrink-0 font-semibold text-[#238B45]">
                    {slot.period}
                  </span>
                  <span className="text-[#183325]">{slot.action}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>

        {/* Mini App de Exercícios CTA Banner */}
        <section className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl bg-[#14532D] p-7 text-center text-white shadow-[0_22px_50px_-24px_rgba(20,83,45,0.45)] sm:flex-row sm:p-8 sm:text-left">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[#86EFAC]">
              <Dumbbell className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#E8F5E9]/85 uppercase">
                Bónus Prático
              </p>
              <h2 className="font-display mt-0.5 text-2xl font-semibold">
                Mini App de Auxílio de Exercícios
              </h2>
              <p className="mt-1 text-sm text-[#E8F5E9]/90">
                Temporizador guiado, descanso automático e treinos em casa
                ajustados ao teu nível.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenExercises}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#238B45] px-6 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-[#43A66A] whitespace-nowrap shrink-0"
          >
            <Dumbbell className="h-4 w-4" />
            ABRIR EXERCÍCIOS
          </button>
        </section>

        {/* EscalePay Checkout CTA */}
        <section className="mt-10 rounded-3xl border-2 border-[#238B45]/25 bg-white p-7 text-center shadow-[0_22px_54px_-26px_rgba(35,139,69,0.28)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
            Acesso Completo · EscalePay
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[#14532D] sm:text-3xl">
            Garante já o teu Projecto Corpo Leve
          </h2>
          <p className="mx-auto mt-2.5 max-w-[52ch] text-sm leading-relaxed text-[#718078]">
            Finaliza a tua compra com segurança através da EscalePay para
            avançares com o teu E-book personalizado e a tua rotina saudável.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3">
            <a
              href={OFFICIAL_CONTACTS.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 w-full max-w-[340px] items-center justify-center gap-2.5 rounded-2xl bg-[#238B45] px-8 text-sm font-bold tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(35,139,69,0.58)] transition-all hover:bg-[#14532D] hover:shadow-[0_18px_36px_-12px_rgba(20,83,45,0.62)] active:scale-[0.99]"
            >
              <ShoppingBag className="h-5 w-5" />
              COMPRAR AGORA
              <ExternalLink className="h-4 w-4 opacity-85" />
            </a>

            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#718078]">
              <ShieldCheck className="h-4 w-4 text-[#238B45]" />
              Pagamento seguro encaminhado para a EscalePay
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 border-t border-[#E8F5E9] pt-5 text-xs font-medium text-[#718078]">
            <button
              type="button"
              onClick={onReplayVideo}
              className="underline underline-offset-4 transition-colors hover:text-[#14532D]"
            >
              Rever vídeo motivacional
            </button>
            <button
              type="button"
              onClick={onRestartAll}
              className="inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors hover:text-[#14532D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Recomeçar questionário
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
