import type { Gender, VisualSlot } from "./media";
import { getAgePortrait, MEDIA } from "./media";

export type QuestionType = "gender" | "age" | "single" | "multi" | "number";

export interface QuestionOption {
  value: string;
  label: string;
  subtitle?: string;
  emoji?: string;
  photoSlot?:
    | "walk"
    | "exercise"
    | "meal"
    | "food"
    | "morning"
    | "calm"
    | "age";
  exclusive?: boolean; // e.g. "Não sigo nenhuma dieta específica"
}

export interface QuizQuestion {
  id: string;
  number: number;
  stage: string;
  stageLabel: string;
  title: string;
  description?: string;
  type: QuestionType;
  visualSlot: VisualSlot;
  emoji?: string;
  options?: QuestionOption[];
  unit?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  optionalWhenUnder18?: boolean;
}

export interface QuizAnswers {
  gender: Gender | null;
  age: string;
  height: string;
  currentWeight: string;
  targetWeight: string;
  reason: string;
  mainGoal: string;
  mainObstacle: string;
  bodyFeeling: string;
  motivation: string;
  dietPreferences: string[];
  dietQuality: string;
  mealsPerDay: string;
  mostFrequentMeal: string;
  fruitsVeggies: string;
  foodDifficulty: string;
  waterIntake: string;
  activityLevel: string;
  currentExercise: string;
  activityPreference: string;
  dailyAvailability: string;
  sleepQuality: string;
  sleepHours: string;
  dailyRoutine: string;
  routineChallenge: string;
  readiness: string;
}

export const EMPTY_ANSWERS: QuizAnswers = {
  gender: null,
  age: "",
  height: "",
  currentWeight: "",
  targetWeight: "",
  reason: "",
  mainGoal: "",
  mainObstacle: "",
  bodyFeeling: "",
  motivation: "",
  dietPreferences: [],
  dietQuality: "",
  mealsPerDay: "",
  mostFrequentMeal: "",
  fruitsVeggies: "",
  foodDifficulty: "",
  waterIntake: "",
  activityLevel: "",
  currentExercise: "",
  activityPreference: "",
  dailyAvailability: "",
  sleepQuality: "",
  sleepHours: "",
  dailyRoutine: "",
  routineChallenge: "",
  readiness: "",
};

export function getOptionThumbnail(
  option: QuestionOption,
  gender: Gender | null,
  ageValue: string
): string | null {
  const isMale = gender === "male";
  switch (option.photoSlot) {
    case "age":
      return getAgePortrait(option.value, gender);
    case "walk":
      return isMale ? MEDIA.maleWalk : MEDIA.femaleWalk;
    case "exercise":
      return isMale ? MEDIA.maleWorkout : MEDIA.femaleYoga;
    case "meal":
      return isMale ? MEDIA.maleMeal : MEDIA.femaleMeal;
    case "food":
      return MEDIA.foodBowls;
    case "morning":
      return isMale ? MEDIA.maleWalk : MEDIA.femaleMorning;
    case "calm":
      return isMale ? getAgePortrait(ageValue || "30_39", gender) : MEDIA.femaleYoga;
    default:
      return null;
  }
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ETAPA A — PERFIL PESSOAL
  {
    id: "gender",
    number: 1,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é o teu género?",
    description:
      "Esta escolha personaliza todas as fotografias, a linguagem e o vídeo final da tua experiência.",
    type: "gender",
    visualSlot: "gender",
    options: [
      { value: "male", label: "Homem", subtitle: "Experiência visual masculina" },
      { value: "female", label: "Mulher", subtitle: "Experiência visual feminina" },
    ],
  },
  {
    id: "age",
    number: 2,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é a tua idade?",
    description:
      "Seleciona a faixa etária que melhor corresponde ao teu momento atual.",
    type: "age",
    visualSlot: "portrait",
    options: [
      { value: "18_29", label: "18–29 anos", photoSlot: "age" },
      { value: "30_39", label: "30–39 anos", photoSlot: "age" },
      { value: "40_49", label: "40–49 anos", photoSlot: "age" },
      { value: "50_59", label: "50–59 anos", photoSlot: "age" },
      { value: "60_80", label: "60–80 anos", photoSlot: "age" },
    ],
  },
  {
    id: "height",
    number: 3,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é a tua altura?",
    description: "Indica a tua altura aproximada em centímetros (ex.: 168).",
    type: "number",
    visualSlot: "morning",
    emoji: "📏",
    unit: "cm",
    placeholder: "Ex.: 170",
    min: 100,
    max: 240,
  },
  {
    id: "currentWeight",
    number: 4,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é o teu peso atual?",
    description:
      "Este dado ajuda a contextualizar o teu ponto de partida com privacidade.",
    type: "number",
    visualSlot: "portrait",
    emoji: "⚖️",
    unit: "kg",
    placeholder: "Ex.: 78",
    min: 25,
    max: 300,
    optionalWhenUnder18: true,
  },
  {
    id: "targetWeight",
    number: 5,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é o teu peso desejado?",
    description:
      "Indica o peso com que te sentes mais confortável, sem pressa nem extremos.",
    type: "number",
    visualSlot: "walk",
    emoji: "🎯",
    unit: "kg",
    placeholder: "Ex.: 68",
    min: 25,
    max: 300,
    optionalWhenUnder18: true,
  },
  {
    id: "reason",
    number: 6,
    stage: "A",
    stageLabel: "Perfil Pessoal",
    title: "Qual é a principal razão pela qual queres emagrecer?",
    type: "single",
    visualSlot: "calm",
    options: [
      { value: "feel_better", label: "Sentir-me melhor comigo mesmo", emoji: "😊" },
      { value: "health", label: "Melhorar a minha saúde", emoji: "❤️" },
      { value: "energy", label: "Ter mais energia", emoji: "⚡" },
      { value: "appearance", label: "Melhorar a minha aparência", emoji: "✨" },
      { value: "habits", label: "Criar hábitos mais saudáveis", emoji: "🌿" },
      {
        value: "comfort",
        label: "Sentir-me mais confortável com o meu corpo",
        emoji: "🧘",
      },
    ],
  },

  // ETAPA B — OBJETIVOS E MOTIVAÇÃO
  {
    id: "mainGoal",
    number: 7,
    stage: "B",
    stageLabel: "Objetivos e Motivação",
    title: "Qual é o teu principal objetivo?",
    type: "single",
    visualSlot: "exercise",
    options: [
      { value: "reduce_fat", label: "Perder gordura corporal", emoji: "🎯" },
      { value: "improve_diet", label: "Melhorar a alimentação", emoji: "🥗" },
      {
        value: "healthy_routine",
        label: "Desenvolver uma rotina saudável",
        emoji: "🌿",
      },
      { value: "fitness", label: "Melhorar a condição física", emoji: "💪" },
      { value: "disposition", label: "Ter mais energia e disposição", emoji: "⚡" },
      {
        value: "wellbeing",
        label: "Melhorar a saúde e bem-estar geral",
        emoji: "❤️",
      },
    ],
  },
  {
    id: "mainObstacle",
    number: 8,
    stage: "B",
    stageLabel: "Objetivos e Motivação",
    title: "O que mais dificulta alcançar os teus objetivos?",
    type: "single",
    visualSlot: "morning",
    options: [
      { value: "no_time", label: "Falta de tempo", emoji: "⏰" },
      { value: "no_motivation", label: "Falta de motivação", emoji: "💪" },
      { value: "disorganized_diet", label: "Alimentação desorganizada", emoji: "🥗" },
      {
        value: "routine_difficulty",
        label: "Dificuldade em manter uma rotina",
        emoji: "📅",
      },
      { value: "low_activity", label: "Pouca atividade física", emoji: "🚶" },
      { value: "where_to_start", label: "Não saber por onde começar", emoji: "🤔" },
    ],
  },
  {
    id: "bodyFeeling",
    number: 9,
    stage: "B",
    stageLabel: "Objetivos e Motivação",
    title: "Como te sentes atualmente em relação ao teu corpo?",
    type: "single",
    visualSlot: "portrait",
    options: [
      { value: "improve_habits", label: "Quero melhorar alguns hábitos", emoji: "🌱" },
      { value: "more_comfortable", label: "Quero sentir-me mais confortável", emoji: "🙂" },
      { value: "gain_confidence", label: "Quero ganhar confiança", emoji: "😌" },
      { value: "care_better", label: "Quero cuidar melhor de mim", emoji: "💚" },
      {
        value: "satisfied_evolve",
        label: "Estou satisfeito, mas quero evoluir",
        emoji: "🚀",
      },
    ],
  },
  {
    id: "motivation",
    number: 10,
    stage: "B",
    stageLabel: "Objetivos e Motivação",
    title: "Qual é a tua motivação para começar?",
    type: "single",
    visualSlot: "walk",
    options: [
      { value: "very_motivated", label: "Muito motivado", emoji: "🔥" },
      {
        value: "need_guidance",
        label: "Quero começar, mas preciso de orientação",
        emoji: "🧭",
      },
      {
        value: "hard_discipline",
        label: "Tenho dificuldade em manter a disciplina",
        emoji: "📋",
      },
      {
        value: "new_routine",
        label: "Quero experimentar uma nova rotina",
        emoji: "🌟",
      },
    ],
  },

  // ETAPA C — ALIMENTAÇÃO
  {
    id: "dietPreferences",
    number: 11,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Segues algum destes tipos de alimentação?",
    description: "Podes selecionar uma ou várias opções.",
    type: "multi",
    visualSlot: "food",
    options: [
      {
        value: "none",
        label: "Não sigo nenhuma dieta específica",
        emoji: "🙂",
        exclusive: true,
      },
      { value: "low_carb", label: "Baixa em carboidratos", emoji: "🥗" },
      { value: "vegetarian", label: "Vegetariana", emoji: "🥦" },
      { value: "vegan", label: "Vegana", emoji: "🌱" },
      { value: "pescatarian", label: "Pescetariana", emoji: "🦐" },
      { value: "lactose_free", label: "Sem lactose", emoji: "🥛" },
      { value: "gluten_free", label: "Sem glúten", emoji: "🥖" },
      { value: "other", label: "Outra preferência alimentar", emoji: "🥑" },
    ],
  },
  {
    id: "dietQuality",
    number: 12,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Como classificarias a tua alimentação atual?",
    type: "single",
    visualSlot: "meal",
    options: [
      { value: "very_balanced", label: "Bastante equilibrada", emoji: "🥗" },
      { value: "somewhat_balanced", label: "Relativamente equilibrada", emoji: "🍽️" },
      { value: "little_disorganized", label: "Um pouco desorganizada", emoji: "😅" },
      { value: "very_disorganized", label: "Muito desorganizada", emoji: "🍔" },
      { value: "no_routine", label: "Não tenho uma rotina definida", emoji: "🕒" },
    ],
  },
  {
    id: "mealsPerDay",
    number: 13,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Quantas refeições costumas fazer por dia?",
    type: "single",
    visualSlot: "food",
    options: [
      { value: "one_two", label: "Uma ou duas", emoji: "🍽️" },
      { value: "three", label: "Três", emoji: "🥣" },
      { value: "four", label: "Quatro", emoji: "🍱" },
      { value: "five_plus", label: "Cinco ou mais", emoji: "🥗" },
      { value: "varies", label: "Depende do dia", emoji: "🔄" },
    ],
  },
  {
    id: "mostFrequentMeal",
    number: 14,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Qual destas refeições costumas fazer com mais frequência?",
    type: "single",
    visualSlot: "meal",
    options: [
      { value: "breakfast", label: "Pequeno-almoço", emoji: "🍳" },
      { value: "lunch", label: "Almoço", emoji: "🍛" },
      { value: "snack", label: "Lanche", emoji: "🍎" },
      { value: "dinner", label: "Jantar", emoji: "🥗" },
      { value: "no_schedule", label: "Não tenho horários definidos", emoji: "🕒" },
    ],
  },
  {
    id: "fruitsVeggies",
    number: 15,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Com que frequência consomes frutas e vegetais?",
    type: "single",
    visualSlot: "food",
    options: [
      { value: "daily", label: "Todos os dias", emoji: "🥦" },
      { value: "few_times_week", label: "Algumas vezes por semana", emoji: "🍏" },
      { value: "rarely", label: "Raramente", emoji: "🥕" },
      { value: "almost_never", label: "Quase nunca", emoji: "🙈" },
    ],
  },
  {
    id: "foodDifficulty",
    number: 16,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Qual é a tua maior dificuldade alimentar?",
    type: "single",
    visualSlot: "meal",
    options: [
      { value: "irregular_hours", label: "Comer fora de horas", emoji: "⏰" },
      { value: "sweets", label: "Consumir muitos doces", emoji: "🍫" },
      { value: "low_water", label: "Beber pouca água", emoji: "💧" },
      { value: "overeating", label: "Comer em excesso", emoji: "🍽️" },
      { value: "organizing_meals", label: "Organizar as refeições", emoji: "📋" },
      {
        value: "choosing_foods",
        label: "Não saber escolher alimentos equilibrados",
        emoji: "🤔",
      },
    ],
  },
  {
    id: "waterIntake",
    number: 17,
    stage: "C",
    stageLabel: "Alimentação",
    title: "Quanta água costumas beber diariamente?",
    type: "single",
    visualSlot: "morning",
    options: [
      { value: "under_500ml", label: "Menos de 500 ml", emoji: "💧" },
      { value: "500ml_1l", label: "Entre 500 ml e 1 litro", emoji: "🥤" },
      { value: "1l_1_5l", label: "Entre 1 e 1,5 litros", emoji: "🚰" },
      { value: "1_5l_2l", label: "Entre 1,5 e 2 litros", emoji: "💦" },
      { value: "over_2l", label: "Mais de 2 litros", emoji: "🌊" },
    ],
  },

  // ETAPA D — ATIVIDADE FÍSICA
  {
    id: "activityLevel",
    number: 18,
    stage: "D",
    stageLabel: "Atividade Física",
    title: "Como classificarias o teu nível de atividade física?",
    type: "single",
    visualSlot: "walk",
    options: [
      { value: "very_low", label: "Muito baixo", emoji: "🛋️" },
      { value: "low", label: "Baixo", emoji: "🚶" },
      { value: "moderate", label: "Moderado", emoji: "🏃" },
      { value: "high", label: "Elevado", emoji: "💪" },
    ],
  },
  {
    id: "currentExercise",
    number: 19,
    stage: "D",
    stageLabel: "Atividade Física",
    title: "Praticas algum exercício atualmente?",
    type: "single",
    visualSlot: "exercise",
    options: [
      { value: "every_day", label: "Sim, todos os dias", emoji: "🏆" },
      { value: "few_times_week", label: "Algumas vezes por semana", emoji: "💪" },
      { value: "once_week", label: "Uma vez por semana", emoji: "📅" },
      { value: "rarely", label: "Raramente", emoji: "🌤️" },
      { value: "none", label: "Não pratico exercício", emoji: "🌱" },
    ],
  },
  {
    id: "activityPreference",
    number: 20,
    stage: "D",
    stageLabel: "Atividade Física",
    title: "Que tipo de atividade preferes?",
    type: "single",
    visualSlot: "exercise",
    options: [
      { value: "walking", label: "Caminhada", emoji: "🚶", photoSlot: "walk" },
      { value: "dancing", label: "Dança", emoji: "💃" },
      {
        value: "home_workouts",
        label: "Exercícios em casa",
        emoji: "🏠",
        photoSlot: "exercise",
      },
      { value: "gym", label: "Ginásio", emoji: "🏋️" },
      { value: "running", label: "Corrida", emoji: "🏃" },
      { value: "stretching", label: "Alongamentos", emoji: "🧘" },
      { value: "undecided", label: "Ainda não sei", emoji: "🤔" },
    ],
  },
  {
    id: "dailyAvailability",
    number: 21,
    stage: "D",
    stageLabel: "Atividade Física",
    title: "Quanto tempo consegues dedicar diariamente à atividade física?",
    type: "single",
    visualSlot: "walk",
    options: [
      { value: "10m", label: "10 minutos", emoji: "⏱️" },
      { value: "15m", label: "15 minutos", emoji: "⏲️" },
      { value: "20m", label: "20 minutos", emoji: "⌛" },
      { value: "30m", label: "30 minutos", emoji: "🕒" },
      { value: "45m", label: "45 minutos", emoji: "🔥" },
      { value: "60m_plus", label: "Uma hora ou mais", emoji: "🏆" },
    ],
  },

  // ETAPA E — ROTINA E ESTILO DE VIDA
  {
    id: "sleepQuality",
    number: 22,
    stage: "E",
    stageLabel: "Rotina e Estilo de Vida",
    title: "Como classificarias a qualidade do teu sono?",
    type: "single",
    visualSlot: "calm",
    options: [
      { value: "very_good", label: "Muito bom", emoji: "😴" },
      { value: "good", label: "Bom", emoji: "🙂" },
      { value: "regular", label: "Regular", emoji: "😐" },
      { value: "poor", label: "Mau", emoji: "😟" },
      { value: "very_poor", label: "Muito mau", emoji: "🥱" },
    ],
  },
  {
    id: "sleepHours",
    number: 23,
    stage: "E",
    stageLabel: "Rotina e Estilo de Vida",
    title: "Quantas horas costumas dormir?",
    type: "single",
    visualSlot: "calm",
    options: [
      { value: "under_5", label: "Menos de 5 horas", emoji: "🌙" },
      { value: "5_6", label: "5–6 horas", emoji: "😪" },
      { value: "7_8", label: "7–8 horas", emoji: "😴" },
      { value: "9_plus", label: "9 horas ou mais", emoji: "🛌" },
    ],
  },
  {
    id: "dailyRoutine",
    number: 24,
    stage: "E",
    stageLabel: "Rotina e Estilo de Vida",
    title: "Como é a tua rotina diária?",
    type: "single",
    visualSlot: "morning",
    options: [
      {
        value: "sitting_work",
        label: "Trabalho sentado a maior parte do dia",
        emoji: "💻",
      },
      { value: "active_work", label: "Trabalho em movimento", emoji: "🚶" },
      { value: "studying", label: "Estudo", emoji: "📚" },
      { value: "home_family", label: "Cuido da casa e da família", emoji: "🏡" },
      { value: "variable", label: "Tenho uma rotina variável", emoji: "🔄" },
    ],
  },
  {
    id: "routineChallenge",
    number: 25,
    stage: "E",
    stageLabel: "Rotina e Estilo de Vida",
    title: "Qual é o teu maior desafio para manter uma rotina saudável?",
    type: "single",
    visualSlot: "portrait",
    options: [
      { value: "no_time", label: "Falta de tempo", emoji: "⏰" },
      { value: "no_organization", label: "Falta de organização", emoji: "🗂️" },
      { value: "no_motivation", label: "Falta de motivação", emoji: "💪" },
      {
        value: "consistency",
        label: "Dificuldade em manter a consistência",
        emoji: "📈",
      },
      {
        value: "no_challenge",
        label: "Não tenho dificuldades específicas",
        emoji: "✨",
      },
    ],
  },
  {
    id: "readiness",
    number: 26,
    stage: "E",
    stageLabel: "Rotina e Estilo de Vida",
    title: "Estás preparado para começar a desenvolver hábitos mais saudáveis?",
    type: "single",
    visualSlot: "walk",
    options: [
      { value: "now", label: "Sim, quero começar agora", emoji: "🚀" },
      {
        value: "with_guidance",
        label: "Sim, mas preciso de orientação",
        emoji: "🧭",
      },
      { value: "gradual", label: "Quero começar gradualmente", emoji: "🌱" },
      {
        value: "exploring",
        label: "Ainda estou a conhecer as possibilidades",
        emoji: "👀",
      },
    ],
  },
];

export function getOptionLabel(
  questionId: string,
  value: string | null
): string {
  if (!value) return "Não informado";
  const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
  const opt = q?.options?.find((o) => o.value === value);
  return opt?.label ?? value;
}

export function getMultiOptionLabels(
  questionId: string,
  values: string[]
): string[] {
  const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
  if (!q?.options) return values;
  return values.map(
    (v) => q.options?.find((o) => o.value === v)?.label ?? v
  );
}
