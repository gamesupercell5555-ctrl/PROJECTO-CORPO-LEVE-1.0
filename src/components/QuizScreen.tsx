import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Gender } from "../data/media";
import { MEDIA } from "../data/media";
import type { QuizAnswers, QuizQuestion } from "../data/quizData";
import { getOptionThumbnail } from "../data/quizData";
import { BrandMark } from "./BrandMark";

interface QuizScreenProps {
  question: QuizQuestion;
  totalQuestions: number;
  answers: QuizAnswers;
  onSingleAnswer: (questionId: keyof QuizAnswers, value: string) => void;
  onMultiToggle: (
    questionId: "dietPreferences",
    value: string,
    exclusive?: boolean
  ) => void;
  onNext: () => void;
  onBack: () => void;
  onGoHome: () => void;
}

export function QuizScreen({
  question,
  totalQuestions,
  answers,
  onSingleAnswer,
  onMultiToggle,
  onNext,
  onBack,
  onGoHome,
}: QuizScreenProps) {
  const fieldKey = question.id as keyof QuizAnswers;
  const rawValue = answers[fieldKey];
  const singleValue = typeof rawValue === "string" ? rawValue : "";
  const multiValue = Array.isArray(rawValue) ? rawValue : [];
  const [validationError, setValidationError] = useState<string | null>(null);
  const [pendingValue, setPendingValue] = useState<string | null>(null);

  const advanceTimerRef = useRef<number | null>(null);
  const advancingRef = useRef(false);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    advancingRef.current = false;
  };

  useEffect(() => {
    clearPendingAdvance();
    setValidationError(null);
    setPendingValue(null);
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [question.id]);

  useEffect(() => {
    return () => {
      clearPendingAdvance();
    };
  }, []);

  const handleSingleSelect = (targetField: keyof QuizAnswers, value: string) => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    setValidationError(null);
    setPendingValue(value);
    onSingleAnswer(targetField, value);

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      advancingRef.current = false;
      onNextRef.current();
    }, 320);
  };

  const handleBackClick = () => {
    clearPendingAdvance();
    onBack();
  };

  const progressPct = Math.round((question.number / totalQuestions) * 100);
  const isSingleAutoAdvance =
    question.type === "gender" ||
    question.type === "age" ||
    question.type === "single";
  const canProceed =
    question.type === "multi"
      ? multiValue.length > 0
      : Boolean(singleValue);

  const validateAndContinue = () => {
    if (question.type === "number") {
      const parsed = Number(singleValue.replace(",", "."));
      if (!singleValue || Number.isNaN(parsed)) {
        setValidationError("Por favor, indica um valor numérico válido.");
        return;
      }
      if (
        (question.min !== undefined && parsed < question.min) ||
        (question.max !== undefined && parsed > question.max)
      ) {
        setValidationError(
          `Indica um valor entre ${question.min} e ${question.max} ${question.unit ?? ""}.`
        );
        return;
      }
      setValidationError(null);
      onNext();
      return;
    }

    if (question.type === "multi") {
      if (multiValue.length === 0) {
        setValidationError("Seleciona pelo menos uma opção para avançar.");
        return;
      }
      setValidationError(null);
      onNext();
      return;
    }

    if (!singleValue) {
      setValidationError("Seleciona uma opção para avançar.");
      return;
    }
    setValidationError(null);
    onNext();
  };

  return (
    <div className="min-h-screen bg-[#F3FAF4] flex flex-col">
      {/* Top sticky progress header */}
      <header className="sticky top-12 z-20 border-b border-[#DCE8DE] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-[760px] px-4 py-3.5 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackClick}
              aria-label="Voltar à pergunta anterior"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-[#183325] transition-colors hover:bg-[#E8F5E9] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4 text-[#238B45]" />
              <span className="hidden sm:inline">Voltar</span>
            </button>

            <BrandMark onClick={onGoHome} subtle />

            <span className="font-mono text-xs font-semibold text-[#238B45] tabular-nums whitespace-nowrap shrink-0">
              {progressPct}%
            </span>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.07em] text-[#718078] uppercase">
              <span className="truncate">
                ETAPA {question.stage} · {question.stageLabel}
              </span>
              <span className="font-mono tabular-nums text-[#183325] whitespace-nowrap shrink-0">
                PERGUNTA {String(question.number).padStart(2, "0")} DE{" "}
                {String(totalQuestions).padStart(2, "0")}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8F5E9]">
              <div
                className="h-full rounded-full bg-[#238B45] transition-[width] duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Question Area — starts cleanly at the top with zero scroll needed */}
      <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col justify-start px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
        <div
          key={question.id}
          className="animate-step-in w-full"
        >
          {/* Question Heading */}
          <div className="mb-6 text-center sm:mb-7">
            <h1
              className="font-display text-[clamp(1.95rem,4.5vw,2.75rem)] leading-[1.12] font-semibold text-[#14532D]"
              style={{ textWrap: "balance" }}
            >
              {question.title}
            </h1>
            {question.description && (
              <p className="mx-auto mt-2.5 max-w-[48ch] text-sm leading-relaxed text-[#718078] sm:text-[15px]">
                {question.description}
              </p>
            )}
          </div>

          {/* 1. GENDER SELECTION (2 dedicated visual portrait cards) */}
          {question.type === "gender" && (
            <div
              className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                pendingValue !== null ? "pointer-events-none" : ""
              }`}
            >
              {(question.options ?? []).map((opt) => {
                const selected = (pendingValue ?? singleValue) === opt.value;
                const imgUrl =
                  opt.value === "male"
                    ? MEDIA.malePortrait
                    : MEDIA.femalePortrait;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSingleSelect("gender", opt.value as Gender)}
                    className={`group overflow-hidden rounded-3xl border-2 bg-white text-left transition-all duration-200 ${
                      selected
                        ? "border-[#238B45] bg-[#E8F5E9]/50 shadow-[0_14px_30px_-14px_rgba(35,139,69,0.42)]"
                        : "border-[#DCE8DE] hover:border-[#43A66A] shadow-[0_6px_20px_-14px_rgba(20,83,45,0.18)]"
                    }`}
                  >
                    <div className="relative aspect-[4/3] max-h-[300px] w-full overflow-hidden bg-[#E8F5E9] sm:aspect-[4/4]">
                      <img
                        src={imgUrl}
                        alt={opt.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {selected && (
                        <span className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#238B45] text-white shadow-md">
                          <Check className="h-4.5 w-4.5" strokeWidth={2.6} />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-5 py-4">
                      <div>
                        <p className="text-lg font-bold tracking-wide text-[#183325] uppercase">
                          {opt.label}
                        </p>
                        {opt.subtitle && (
                          <p className="mt-0.5 text-xs text-[#718078]">
                            {opt.subtitle}
                          </p>
                        )}
                      </div>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          selected
                            ? "border-[#238B45] bg-[#238B45] text-white"
                            : "border-[#C7D7CA] bg-white"
                        }`}
                      >
                        {selected && <Check className="h-4 w-4" strokeWidth={2.6} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. AGE SELECTION (5 individual portrait cards — Simple Life style) */}
          {question.type === "age" && (
            <div
              className={`flex flex-col gap-3 ${
                pendingValue !== null ? "pointer-events-none" : ""
              }`}
            >
              {(question.options ?? []).map((opt) => {
                const selected = (pendingValue ?? singleValue) === opt.value;
                const thumb = getOptionThumbnail(
                  opt,
                  answers.gender,
                  answers.age
                );

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSingleSelect("age", opt.value)}
                    className={`flex min-h-[88px] w-full items-center gap-4 overflow-hidden rounded-2xl border-2 bg-white p-2.5 pr-5 text-left transition-all duration-150 ${
                      selected
                        ? "border-[#238B45] bg-[#E8F5E9] shadow-[0_8px_22px_-12px_rgba(35,139,69,0.4)]"
                        : "border-[#DCE8DE] hover:border-[#43A66A] hover:bg-[#F8FCF9]"
                    }`}
                  >
                    {/* Distinct age-specific portrait on the left */}
                    <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F3FAF4] sm:h-[78px] sm:w-[78px]">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={opt.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>

                    {/* Text centered vertically */}
                    <span className="flex-1 text-base font-semibold text-[#183325] sm:text-lg">
                      {opt.label}
                    </span>

                    {/* Circular radio selector on right */}
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        selected
                          ? "border-[#238B45] bg-[#238B45] text-white"
                          : "border-[#C4D5C8] bg-white"
                      }`}
                    >
                      {selected && <Check className="h-4 w-4" strokeWidth={2.6} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. MULTI-SELECT & SINGLE-SELECT VISUAL OPTION CARDS */}
          {(question.type === "multi" || question.type === "single") && (
            <div
              className={`flex flex-col gap-3 ${
                question.type === "single" && pendingValue !== null
                  ? "pointer-events-none"
                  : ""
              }`}
            >
              {(question.options ?? []).map((opt) => {
                const isMulti = question.type === "multi";
                const selected = isMulti
                  ? multiValue.includes(opt.value)
                  : (pendingValue ?? singleValue) === opt.value;
                const thumb = opt.photoSlot
                  ? getOptionThumbnail(opt, answers.gender, answers.age)
                  : null;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      if (isMulti) {
                        onMultiToggle(
                          "dietPreferences",
                          opt.value,
                          opt.exclusive
                        );
                        setValidationError(null);
                      } else {
                        handleSingleSelect(fieldKey, opt.value);
                      }
                    }}
                    className={`flex min-h-[70px] w-full items-center gap-4 rounded-2xl border-2 bg-white px-4 py-3 text-left transition-all duration-150 sm:px-5 ${
                      selected
                        ? "border-[#238B45] bg-[#E8F5E9] shadow-[0_8px_20px_-14px_rgba(35,139,69,0.42)]"
                        : "border-[#DCE8DE] hover:border-[#43A66A] hover:bg-[#F8FCF9]"
                    }`}
                  >
                    {/* Left visual: individual thumbnail OR large balanced emoji */}
                    {thumb ? (
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E8F5E9]">
                        <img
                          src={thumb}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[26px] leading-none transition-colors ${
                          selected ? "bg-white/90" : "bg-[#F3FAF4]"
                        }`}
                      >
                        {opt.emoji ?? "🌿"}
                      </span>
                    )}

                    {/* Center answer label */}
                    <span
                      className={`flex-1 text-[15px] leading-snug sm:text-base ${
                        selected
                          ? "font-semibold text-[#14532D]"
                          : "font-medium text-[#183325]"
                      }`}
                    >
                      {opt.label}
                    </span>

                    {/* Right selector: square checkbox for multi, circle for single */}
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 transition-colors ${
                        isMulti ? "rounded-lg" : "rounded-full"
                      } ${
                        selected
                          ? "border-[#238B45] bg-[#238B45] text-white"
                          : "border-[#C4D5C8] bg-white"
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 4. NUMERIC INPUT CARD */}
          {question.type === "number" && (
            <div className="mx-auto max-w-[460px] rounded-3xl border-2 border-[#DCE8DE] bg-white p-7 shadow-[0_14px_34px_-22px_rgba(20,83,45,0.2)] sm:p-8">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5E9] text-3xl">
                {question.emoji ?? "📏"}
              </div>
              <div className="relative flex items-center">
                <input
                  type="number"
                  inputMode="decimal"
                  min={question.min}
                  max={question.max}
                  step="any"
                  value={singleValue}
                  onChange={(e) => {
                    onSingleAnswer(fieldKey, e.target.value);
                    setValidationError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") validateAndContinue();
                  }}
                  placeholder={question.placeholder}
                  className="h-16 w-full rounded-2xl border-2 border-[#DCE8DE] bg-[#F3FAF4] pr-16 pl-5 text-center text-2xl font-semibold text-[#183325] placeholder:font-normal placeholder:text-[#98A89E] transition-colors focus:border-[#238B45] focus:bg-white focus:outline-none tabular-nums"
                />
                <span className="pointer-events-none absolute right-5 text-base font-semibold text-[#238B45]">
                  {question.unit}
                </span>
              </div>
              {question.min !== undefined && question.max !== undefined && (
                <p className="mt-3 text-center text-xs text-[#718078]">
                  Intervalo válido: {question.min}–{question.max} {question.unit}
                </p>
              )}
            </div>
          )}

          {validationError && (
            <p
              role="alert"
              className="mt-4 text-center text-sm font-medium text-[#9A3412]"
            >
              {validationError}
            </p>
          )}

          {/* Action button ONLY for multi-select and numeric questions */}
          {!isSingleAutoAdvance && (
            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={validateAndContinue}
                disabled={!canProceed}
                className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#238B45] px-8 text-sm font-semibold tracking-wide text-white shadow-[0_12px_26px_-12px_rgba(35,139,69,0.55)] transition-all hover:bg-[#14532D] disabled:cursor-not-allowed disabled:bg-[#B8CDBE] disabled:shadow-none sm:w-auto sm:min-w-[240px] whitespace-nowrap shrink-0"
              >
                {question.number === totalQuestions ? "VER RESULTADO" : "AVANÇAR"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
