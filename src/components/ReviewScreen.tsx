import { ArrowRight, CheckCircle2, Star } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "./BrandMark";

interface ReviewScreenProps {
  savedRating: number;
  savedComment: string;
  onSubmitReview: (rating: number, comment: string) => void;
  onBack: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Pode melhorar",
  2: "Razoável",
  3: "Boa experiência",
  4: "Muito boa",
  5: "Excelente experiência",
};

export function ReviewScreen({
  savedRating,
  savedComment,
  onSubmitReview,
  onBack,
}: ReviewScreenProps) {
  const [rating, setRating] = useState(savedRating);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(savedComment);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(savedRating > 0);

  const activeStars = hoverRating || rating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Seleciona de 1 a 5 estrelas antes de enviar a avaliação.");
      return;
    }
    setError(null);
    setSubmitted(true);
    onSubmitReview(rating, comment.trim());
  };

  return (
    <div className="min-h-screen bg-[#F3FAF4] flex flex-col">
      <header className="border-b border-[#DCE8DE] bg-white/90">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-medium text-[#718078] transition-colors hover:text-[#14532D] whitespace-nowrap shrink-0"
          >
            Voltar ao perfil
          </button>
          <BrandMark subtle />
          <span className="w-16 shrink-0" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-5 py-10 sm:px-8">
        <form
          onSubmit={handleSubmit}
          className="animate-step-in rounded-3xl border border-[#DCE8DE] bg-white p-7 text-center shadow-[0_22px_54px_-28px_rgba(20,83,45,0.2)] sm:p-10"
        >
          <p className="text-xs font-semibold tracking-[0.14em] text-[#238B45] uppercase">
            A tua opinião
          </p>
          <h1 className="font-display mt-2 text-[clamp(1.9rem,3.6vw,2.6rem)] leading-tight font-semibold text-[#14532D]">
            O que achaste da tua experiência?
          </h1>
          <p className="mx-auto mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#718078]">
            A tua opinião é muito importante para nós. Ajuda-nos a melhorar o
            Projecto Corpo Leve.
          </p>

          {/* 5 Large Interactive Stars */}
          <div
            role="radiogroup"
            aria-label="Avaliação de 1 a 5 estrelas"
            className="mt-8 flex items-center justify-center gap-2 sm:gap-3"
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const filled = value <= activeStars;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
                  onMouseEnter={() => setHoverRating(value)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => {
                    setRating(value);
                    setError(null);
                  }}
                  className="rounded-xl p-1.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#238B45]"
                >
                  <Star
                    className={`h-10 w-10 sm:h-12 sm:w-12 transition-colors ${
                      filled
                        ? "fill-[#238B45] text-[#238B45]"
                        : "fill-[#F3FAF4] text-[#C5D6C9]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-3 min-h-[20px] text-sm font-medium text-[#238B45]">
            {activeStars > 0 ? RATING_LABELS[activeStars] : "Toca numa estrela"}
          </p>

          <div className="mt-7 text-left">
            <label
              htmlFor="review-comment"
              className="mb-2 block text-sm font-medium text-[#183325]"
            >
              Queres deixar uma opinião sobre a tua experiência?
            </label>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Escreve a tua opinião (opcional)..."
              className="w-full resize-none rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] p-4 text-sm text-[#183325] placeholder:text-[#8E9E94] focus:border-[#238B45] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="mt-3 text-left text-sm font-medium text-[#9A3412]">
              {error}
            </p>
          )}

          {submitted && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#E8F5E9] px-4 py-2.5 text-sm font-medium text-[#14532D]">
              <CheckCircle2 className="h-4 w-4 text-[#238B45]" />
              Avaliação guardada com sucesso. Obrigado!
            </div>
          )}

          <button
            type="submit"
            className="mt-7 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#238B45] px-7 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(35,139,69,0.55)] transition-colors hover:bg-[#14532D]"
          >
            ENVIAR AVALIAÇÃO
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
