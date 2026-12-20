import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ClosingVideoScreen } from "./components/ClosingVideoScreen";
import { ExerciseHelperApp } from "./components/ExerciseHelperApp";
import { FinalScreen } from "./components/FinalScreen";
import { LandingScreen } from "./components/LandingScreen";
import { ProcessingScreen } from "./components/ProcessingScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import type { ChatMessage } from "./components/SupportDrawer";
import { SupportDrawer } from "./components/SupportDrawer";
import { TopContactBar } from "./components/TopContactBar";
import type { SupportTab } from "./data/contact";
import { OFFICIAL_CONTACTS } from "./data/contact";
import type { Gender } from "./data/media";
import { CLOSING_NARRATIONS } from "./data/media";
import type { QuizAnswers } from "./data/quizData";
import { EMPTY_ANSWERS, QUIZ_QUESTIONS } from "./data/quizData";
import { buildPersonalizedProfile } from "./utils/personalization";

type AppStage =
  | "landing"
  | "quiz"
  | "processing"
  | "results"
  | "review"
  | "video"
  | "final"
  | "exercises";

interface SavedSession {
  answers: QuizAnswers;
  stepIndex: number;
  reviewRating: number;
  reviewComment: string;
}

const STORAGE_KEY = "projecto_corpo_leve_session_v2";

function loadSession(): SavedSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      answers: {
        ...EMPTY_ANSWERS,
        ...(parsed.answers ?? {}),
        dietPreferences: Array.isArray(parsed.answers?.dietPreferences)
          ? parsed.answers.dietPreferences
          : [],
      },
      stepIndex:
        typeof parsed.stepIndex === "number"
          ? Math.max(0, Math.min(QUIZ_QUESTIONS.length - 1, parsed.stepIndex))
          : 0,
      reviewRating:
        typeof parsed.reviewRating === "number" ? parsed.reviewRating : 0,
      reviewComment:
        typeof parsed.reviewComment === "string" ? parsed.reviewComment : "",
    };
  } catch {
    return null;
  }
}

export default function App() {
  const initialSession = useMemo(() => loadSession(), []);

  const [stage, setStage] = useState<AppStage>("landing");
  const [answers, setAnswers] = useState<QuizAnswers>(
    initialSession?.answers ?? EMPTY_ANSWERS
  );
  const [stepIndex, setStepIndex] = useState(initialSession?.stepIndex ?? 0);
  const [reviewRating, setReviewRating] = useState(
    initialSession?.reviewRating ?? 0
  );
  const [reviewComment, setReviewComment] = useState(
    initialSession?.reviewComment ?? ""
  );

  const [narrationCache, setNarrationCache] = useState<
    Partial<Record<Gender, string>>
  >({});
  const [narrationStatus, setNarrationStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [narrationError, setNarrationError] = useState<string | null>(null);
  const inFlightGenderRef = useRef<Gender | null>(null);

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportTab, setSupportTab] = useState<SupportTab>("assistant");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "greeting-initial",
      role: "assistant",
      content: OFFICIAL_CONTACTS.assistantGreeting,
    },
  ]);

  const openSupport = useCallback((tab: SupportTab) => {
    setSupportTab(tab);
    setSupportOpen(true);
  }, []);

  const hasSavedProgress = useMemo(() => {
    return Boolean(answers.gender) && stepIndex < QUIZ_QUESTIONS.length;
  }, [answers.gender, stepIndex]);

  useEffect(() => {
    try {
      const payload: SavedSession = {
        answers,
        stepIndex,
        reviewRating,
        reviewComment,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [answers, stepIndex, reviewRating, reviewComment]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [stage, stepIndex]);

  const profile = useMemo(() => buildPersonalizedProfile(answers), [answers]);
  const selectedGender: Gender = answers.gender ?? "female";

  const fetchNarrationForGender = useCallback(
    async (targetGender: Gender) => {
      if (narrationCache[targetGender]) {
        setNarrationStatus("ready");
        setNarrationError(null);
        return;
      }
      if (inFlightGenderRef.current === targetGender) return;

      inFlightGenderRef.current = targetGender;
      setNarrationStatus("loading");
      setNarrationError(null);

      try {
        const text = CLOSING_NARRATIONS[targetGender];
        const res = await fetch("/api/narration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voice: "Kore",
            language: "pt-PT",
            style:
              "Warm, empathetic, natural adult Portuguese female voice, welcoming and motivating wellness coach tone, clear gentle rhythm, never robotic",
          }),
        });

        const data = (await res.json()) as {
          audioBase64?: string;
          error?: string;
        };

        if (!res.ok || !data.audioBase64) {
          throw new Error(
            data.error || "Não foi possível gerar a narração em português."
          );
        }

        setNarrationCache((prev) => ({
          ...prev,
          [targetGender]: data.audioBase64,
        }));
        setNarrationStatus("ready");
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Erro inesperado ao ligar ao serviço de áudio.";
        setNarrationError(msg);
        setNarrationStatus("error");
      } finally {
        inFlightGenderRef.current = null;
      }
    },
    [narrationCache]
  );

  useEffect(() => {
    if (
      stage === "processing" ||
      stage === "results" ||
      stage === "review" ||
      stage === "video"
    ) {
      if (narrationCache[selectedGender]) {
        setNarrationStatus("ready");
      } else if (narrationStatus === "idle") {
        void fetchNarrationForGender(selectedGender);
      }
    }
  }, [fetchNarrationForGender, narrationCache, narrationStatus, selectedGender, stage]);

  const handleStartFresh = () => {
    setAnswers(EMPTY_ANSWERS);
    setStepIndex(0);
    setReviewRating(0);
    setReviewComment("");
    setNarrationStatus("idle");
    setNarrationError(null);
    setStage("quiz");
  };

  const handleSingleAnswer = (questionId: keyof QuizAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (questionId === "gender" && value !== answers.gender) {
      setNarrationStatus(narrationCache[value as Gender] ? "ready" : "idle");
      setNarrationError(null);
    }
  };

  const handleMultiToggle = (
    questionId: "dietPreferences",
    value: string,
    exclusive?: boolean
  ) => {
    setAnswers((prev) => {
      const current = prev[questionId] ?? [];
      if (exclusive) {
        return {
          ...prev,
          [questionId]: current.includes(value) ? [] : [value],
        };
      }
      const withoutExclusive = current.filter((v) => v !== "none");
      const exists = withoutExclusive.includes(value);
      return {
        ...prev,
        [questionId]: exists
          ? withoutExclusive.filter((v) => v !== value)
          : [...withoutExclusive, value],
      };
    });
  };

  const handleQuizNext = () => {
    if (stepIndex < QUIZ_QUESTIONS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      setStage("processing");
      void fetchNarrationForGender(selectedGender);
    }
  };

  const handleQuizBack = () => {
    if (stepIndex === 0) {
      setStage("landing");
    } else {
      setStepIndex((i) => Math.max(0, i - 1));
    }
  };

  const assistantContext = useMemo(
    () => ({
      gender: answers.gender ? profile.genderLabel : undefined,
      goal: answers.mainGoal ? profile.goalLabel : undefined,
      activityPreference: answers.activityPreference
        ? profile.activityPreferenceLabel
        : undefined,
      dietProfile:
        answers.dietPreferences.length > 0 ? profile.dietProfileLabel : undefined,
    }),
    [
      answers.activityPreference,
      answers.dietPreferences.length,
      answers.gender,
      answers.mainGoal,
      profile.activityPreferenceLabel,
      profile.dietProfileLabel,
      profile.genderLabel,
      profile.goalLabel,
    ]
  );

  let activeScreen: React.ReactNode;

  if (stage === "landing") {
    activeScreen = (
      <LandingScreen
        hasSavedProgress={hasSavedProgress}
        savedQuestionNumber={stepIndex + 1}
        onStartQuiz={handleStartFresh}
        onResumeQuiz={() => setStage("quiz")}
      />
    );
  } else if (stage === "quiz") {
    activeScreen = (
      <QuizScreen
        question={QUIZ_QUESTIONS[stepIndex]}
        totalQuestions={QUIZ_QUESTIONS.length}
        answers={answers}
        onSingleAnswer={handleSingleAnswer}
        onMultiToggle={handleMultiToggle}
        onNext={handleQuizNext}
        onBack={handleQuizBack}
        onGoHome={() => setStage("landing")}
      />
    );
  } else if (stage === "processing") {
    activeScreen = <ProcessingScreen onComplete={() => setStage("results")} />;
  } else if (stage === "results") {
    activeScreen = (
      <ResultsScreen
        gender={answers.gender}
        ageValue={answers.age}
        profile={profile}
        onContinueToReview={() => setStage("review")}
        onEditAnswers={() => {
          setStepIndex(0);
          setStage("quiz");
        }}
      />
    );
  } else if (stage === "review") {
    activeScreen = (
      <ReviewScreen
        savedRating={reviewRating}
        savedComment={reviewComment}
        onSubmitReview={(rating, comment) => {
          setReviewRating(rating);
          setReviewComment(comment);
          setStage("video");
        }}
        onBack={() => setStage("results")}
      />
    );
  } else if (stage === "video") {
    activeScreen = (
      <ClosingVideoScreen
        gender={selectedGender}
        cachedAudioBase64={narrationCache[selectedGender] ?? null}
        narrationStatus={
          narrationCache[selectedGender] ? "ready" : narrationStatus
        }
        narrationError={narrationError}
        onRetryNarration={() => void fetchNarrationForGender(selectedGender)}
        onContinueFinal={() => setStage("final")}
      />
    );
  } else if (stage === "exercises") {
    activeScreen = (
      <ExerciseHelperApp
        gender={selectedGender}
        answers={answers}
        onBack={() => setStage("final")}
      />
    );
  } else {
    activeScreen = (
      <FinalScreen
        gender={selectedGender}
        profile={profile}
        onOpenExercises={() => setStage("exercises")}
        onReplayVideo={() => setStage("video")}
        onRestartAll={handleStartFresh}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F3FAF4]">
      <TopContactBar onOpenSupport={openSupport} />
      {activeScreen}
      <SupportDrawer
        isOpen={supportOpen}
        activeTab={supportTab}
        onTabChange={setSupportTab}
        onClose={() => setSupportOpen(false)}
        contextSummary={assistantContext}
        messages={chatMessages}
        onMessagesChange={setChatMessages}
      />
    </div>
  );
}
