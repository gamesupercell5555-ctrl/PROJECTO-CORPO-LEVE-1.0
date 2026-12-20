export type Gender = "male" | "female";

export const MEDIA = {
  // Neutral / Landing / Food
  heroCommunity: "/src/assets/images/scene_park_community_1797704207584.jpg",
  foodBowls: "/src/assets/images/scene_healthy_nutrition_1797704210246.jpg",

  // Female-only visual library
  femalePortrait: "/src/assets/images/quiz_gender_female_1797705395659.jpg",
  femaleMorning: "/src/assets/images/scene_morning_habit_1797704207243.jpg",
  femaleWalk: "/src/assets/images/female_park_walk_1797705397134.jpg",
  femaleMeal: "/src/assets/images/female_healthy_meal_1797705396280.jpg",
  femaleYoga: "/src/assets/images/scene_yoga_wellness_1797704209172.jpg",

  // Female age portraits (5 distinct women)
  femaleAge18_29: "/src/assets/images/age_female_18_29_1797705854763.jpg",
  femaleAge30_39: "/src/assets/images/quiz_gender_female_1797705395659.jpg",
  femaleAge40_49: "/src/assets/images/age_female_40_49_1797705853009.jpg",
  femaleAge50_59: "/src/assets/images/age_female_50_59_1797706974459.jpg",
  femaleAge60_80: "/src/assets/images/age_female_60_80_1797705854032.jpg",

  // Male-only visual library
  malePortrait: "/src/assets/images/quiz_gender_male_1797705394845.jpg",
  maleWorkout: "/src/assets/images/scene_home_workout_1797704209372.jpg",
  maleWalk: "/src/assets/images/male_park_walk_1797705393461.jpg",
  maleMeal: "/src/assets/images/male_healthy_meal_1797705395188.jpg",

  // Male age portraits (5 distinct men)
  maleAge18_29: "/src/assets/images/age_male_18_29_1797705852543.jpg",
  maleAge30_39: "/src/assets/images/quiz_gender_male_1797705394845.jpg",
  maleAge40_49: "/src/assets/images/age_male_40_49_1797705853778.jpg",
  maleAge50_59: "/src/assets/images/age_male_50_59_1797706973365.jpg",
  maleAge60_80: "/src/assets/images/age_male_60_80_1797705854694.jpg",
} as const;

export type VisualSlot =
  | "gender"
  | "portrait"
  | "morning"
  | "walk"
  | "meal"
  | "food"
  | "exercise"
  | "calm";

export function getAgePortrait(
  ageBracket: string,
  gender: Gender | null
): string {
  const isMale = gender === "male";
  switch (ageBracket) {
    case "18_29":
      return isMale ? MEDIA.maleAge18_29 : MEDIA.femaleAge18_29;
    case "30_39":
      return isMale ? MEDIA.maleAge30_39 : MEDIA.femaleAge30_39;
    case "40_49":
      return isMale ? MEDIA.maleAge40_49 : MEDIA.femaleAge40_49;
    case "50_59":
      return isMale ? MEDIA.maleAge50_59 : MEDIA.femaleAge50_59;
    case "60_80":
      return isMale ? MEDIA.maleAge60_80 : MEDIA.femaleAge60_80;
    default:
      return isMale ? MEDIA.maleAge30_39 : MEDIA.femaleAge30_39;
  }
}

export function getContextualImage(
  slot: VisualSlot,
  gender: Gender | null,
  ageBracket?: string
): string {
  const isMale = gender === "male";

  switch (slot) {
    case "portrait":
      if (ageBracket) return getAgePortrait(ageBracket, gender);
      return isMale ? MEDIA.malePortrait : MEDIA.femalePortrait;
    case "morning":
      return isMale ? MEDIA.maleWalk : MEDIA.femaleMorning;
    case "walk":
      return isMale ? MEDIA.maleWalk : MEDIA.femaleWalk;
    case "meal":
      return isMale ? MEDIA.maleMeal : MEDIA.femaleMeal;
    case "food":
      return MEDIA.foodBowls;
    case "exercise":
      return isMale ? MEDIA.maleWorkout : MEDIA.femaleYoga;
    case "calm":
      return isMale ? MEDIA.maleWalk : MEDIA.femaleYoga;
    default:
      return isMale ? MEDIA.maleWalk : MEDIA.femaleMorning;
  }
}

export interface VideoSceneFrame {
  id: string;
  imageUrl: string | null;
  label: string;
  focalX: number;
  focalY: number;
  motion: "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "drift-up";
  isOutro?: boolean;
}

export function getVideoFramesForGender(gender: Gender): VideoSceneFrame[] {
  if (gender === "male") {
    return [
      {
        id: "m-1",
        imageUrl: MEDIA.maleWalk,
        label: "O primeiro passo",
        focalX: 0.5,
        focalY: 0.34,
        motion: "zoom-in",
      },
      {
        id: "m-2",
        imageUrl: MEDIA.maleMeal,
        label: "Alimentação equilibrada",
        focalX: 0.56,
        focalY: 0.3,
        motion: "pan-left",
      },
      {
        id: "m-3",
        imageUrl: MEDIA.maleWorkout,
        label: "Consistência no teu ritmo",
        focalX: 0.55,
        focalY: 0.3,
        motion: "zoom-in",
      },
      {
        id: "m-4",
        imageUrl: MEDIA.foodBowls,
        label: "Escolhas conscientes",
        focalX: 0.54,
        focalY: 0.5,
        motion: "zoom-out",
      },
      {
        id: "m-5",
        imageUrl: MEDIA.maleWalk,
        label: "Pequenas decisões, grandes conquistas",
        focalX: 0.5,
        focalY: 0.36,
        motion: "drift-up",
      },
      {
        id: "m-outro",
        imageUrl: null,
        label: "Encerramento",
        focalX: 0.5,
        focalY: 0.5,
        motion: "zoom-in",
        isOutro: true,
      },
    ];
  }

  return [
    {
      id: "f-1",
      imageUrl: MEDIA.femaleMorning,
      label: "O primeiro passo",
      focalX: 0.52,
      focalY: 0.34,
      motion: "zoom-in",
    },
    {
      id: "f-2",
      imageUrl: MEDIA.femaleMeal,
      label: "Alimentação equilibrada",
      focalX: 0.54,
      focalY: 0.32,
      motion: "pan-right",
    },
    {
      id: "f-3",
      imageUrl: MEDIA.femaleWalk,
      label: "Cada pequena conquista conta",
      focalX: 0.52,
      focalY: 0.32,
      motion: "zoom-in",
    },
    {
      id: "f-4",
      imageUrl: MEDIA.foodBowls,
      label: "Cuidado diário",
      focalX: 0.54,
      focalY: 0.5,
      motion: "zoom-out",
    },
    {
      id: "f-5",
      imageUrl: MEDIA.femaleYoga,
      label: "Acredita em ti e no teu ritmo",
      focalX: 0.48,
      focalY: 0.38,
      motion: "drift-up",
    },
    {
      id: "f-outro",
      imageUrl: null,
      label: "Encerramento",
      focalX: 0.5,
      focalY: 0.5,
      motion: "zoom-in",
      isOutro: true,
    },
  ];
}

export const CLOSING_NARRATIONS: Record<Gender, string> = {
  female:
    "Parabéns! Chegaste ao fim desta primeira etapa. Analisámos as tuas respostas e agora temos uma visão mais clara dos teus objetivos, das tuas preferências e da rotina que desejas construir. O teu programa Corpo Leve foi preparado para te ajudar a desenvolver hábitos mais saudáveis, melhorar a tua alimentação e cuidar melhor de ti. Lembra-te: não precisas de mudar tudo de uma só vez. Cada pequena conquista conta. Acredita em ti, respeita o teu ritmo e começa esta nova etapa com confiança. O teu plano Corpo Leve está preparado. Agora é a tua vez de começar!",
  male:
    "Parabéns! Concluíste esta primeira etapa. Analisámos as tuas respostas e organizámos uma experiência de acordo com os teus objetivos, preferências e estilo de vida. O teu programa Corpo Leve está preparado para te acompanhar na construção de hábitos mais saudáveis, numa alimentação equilibrada e numa rotina mais ativa. Não precisas de fazer tudo de uma vez. O importante é manter a consistência e evoluir ao teu próprio ritmo. Cuida de ti, acredita no processo e transforma pequenas decisões em grandes conquistas. O teu plano Corpo Leve está preparado. Agora é hora de começar!",
};
