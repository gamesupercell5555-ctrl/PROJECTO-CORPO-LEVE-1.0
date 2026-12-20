import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import type { Gender } from "../data/media";
import { getContextualImage } from "../data/media";
import type { PersonalizedProfile } from "../utils/personalization";
import { BrandMark } from "./BrandMark";

interface ResultsScreenProps {
  gender: Gender | null;
  ageValue: string;
  profile: PersonalizedProfile;
  onContinueToReview: () => void;
  onEditAnswers: () => void;
}

export function ResultsScreen({
  gender,
  ageValue,
  profile,
  onContinueToReview,
  onEditAnswers,
}: ResultsScreenProps) {
  const heroPhoto = getContextualImage("portrait", gender, ageValue);

  const summaryItems = [
    { label: "Género", value: profile.genderLabel },
    { label: "Idade", value: profile.ageLabel },
    { label: "Peso atual", value: profile.currentWeightLabel },
    { label: "Objetivo", value: profile.goalLabel },
    { label: "Atividade preferida", value: profile.activityPreferenceLabel },
    { label: "Principal dificuldade", value: profile.mainObstacleLabel },
    { label: "Perfil alimentar", value: profile.dietProfileLabel },
    { label: "Disponibilidade diária", value: profile.dailyAvailabilityLabel },
  ];

  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      <header className="border-b border-[#DCE8DE] bg-white/90">
        <div className="mx-auto flex h-16 max-w-[1060px] items-center justify-between gap-4 px-5 sm:px-8">
          <BrandMark subtle />
          <button
            type="button"
            onClick={onEditAnswers}
            className="text-xs font-medium text-[#238B45] underline underline-offset-4 hover:text-[#14532D] whitespace-nowrap shrink-0"
          >
            Rever respostas
          </button>
        </div>
      </header>

      <main className="animate-step-in mx-auto max-w-[1060px] px-5 py-10 sm:px-8 sm:py-14">
        {/* Hero header card */}
        <div className="grid grid-cols-1 items-stretch gap-6 rounded-3xl border border-[#DCE8DE] bg-white p-6 shadow-[0_20px_50px_-26px_rgba(20,83,45,0.2)] sm:p-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-8">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
              Análise Concluída
            </p>
            <h1
              className="font-display mt-2 text-[clamp(2rem,4vw,3.15rem)] leading-[1.06] font-semibold text-[#14532D]"
              style={{ textWrap: "balance" }}
            >
              Teu Perfil Corpo Leve está pronto!
            </h1>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#718078] sm:text-base">
              Reunimos todas as tuas escolhas para desenhar um ponto de partida
              equilibrado, respeitando o teu ritmo, as tuas preferências e o teu
              dia a dia.
            </p>

            {profile.safetyNotice && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-[#E8F5E9] p-4 text-xs leading-relaxed text-[#14532D]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#238B45]" />
                <p>{profile.safetyNotice}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="h-full min-h-[200px] overflow-hidden rounded-2xl bg-[#E8F5E9]">
              <img
                src={heroPhoto}
                alt={`Perfil ${profile.genderLabel}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Summary grid of user's real choices */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#DCE8DE] bg-white p-5"
            >
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#718078] uppercase">
                {item.label}
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-[#183325]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Highlight card: A TUA NOVA ROTINA SAUDÁVEL */}
        <section className="mt-8 rounded-3xl bg-[#14532D] p-7 text-white shadow-[0_24px_56px_-28px_rgba(20,83,45,0.45)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#E8F5E9]/85 uppercase">
            Direcionamento Personalizado
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl">
            A tua nova rotina saudável
          </h2>
          <p className="mt-3 max-w-[66ch] text-sm leading-[1.7] text-[#E8F5E9] sm:text-base">
            {profile.routineSummary}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {profile.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl bg-white/10 p-5 backdrop-blur-xs"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#86EFAC]" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {rec.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#E8F5E9]/90 sm:text-sm">
                      {rec.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA to next step: 5-star review */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#DCE8DE] bg-white p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <div>
            <p className="text-base font-semibold text-[#183325]">
              Pronto para o próximo passo?
            </p>
            <p className="mt-0.5 text-sm text-[#718078]">
              Partilha uma breve avaliação antes de assistir à tua mensagem
              motivacional personalizada.
            </p>
          </div>
          <button
            type="button"
            onClick={onContinueToReview}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#238B45] px-7 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(35,139,69,0.55)] transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
          >
            Continuar
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
