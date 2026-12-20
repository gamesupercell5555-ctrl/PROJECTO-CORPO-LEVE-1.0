import type { QuizAnswers } from "../data/quizData";
import { getMultiOptionLabels, getOptionLabel } from "../data/quizData";

export interface FocusRecommendation {
  id: string;
  title: string;
  description: string;
}

export interface PersonalizedProfile {
  isUnder18: boolean;
  genderLabel: string;
  ageLabel: string;
  currentWeightLabel: string;
  heightLabel: string;
  goalLabel: string;
  activityPreferenceLabel: string;
  mainObstacleLabel: string;
  dietProfileLabel: string;
  dietPreferencesLabels: string[];
  dailyAvailabilityLabel: string;
  motivationLabel: string;
  routineSummary: string;
  recommendations: FocusRecommendation[];
  ebookHighlights: string[];
  dailyRoutineOutline: { period: string; action: string }[];
  safetyNotice?: string;
}

export function buildPersonalizedProfile(
  answers: QuizAnswers
): PersonalizedProfile {
  const isUnder18 = answers.age === "under_18";
  const genderLabel =
    answers.gender === "male"
      ? "Masculino"
      : answers.gender === "female"
      ? "Feminino"
      : "Não selecionado";
  const ageLabel = getOptionLabel("age", answers.age);
  const currentWeightLabel = answers.currentWeight
    ? `${answers.currentWeight} kg`
    : "Não informado";
  const heightLabel = answers.height ? `${answers.height} cm` : "Não informada";
  const goalLabel = isUnder18
    ? "Bem-estar e hábitos saudáveis"
    : getOptionLabel("mainGoal", answers.mainGoal);
  const activityPreferenceLabel = getOptionLabel(
    "activityPreference",
    answers.activityPreference
  );
  const mainObstacleLabel = getOptionLabel("mainObstacle", answers.mainObstacle);
  const dietProfileLabel = getOptionLabel("dietQuality", answers.dietQuality);
  const dietPreferencesLabels = getMultiOptionLabels(
    "dietPreferences",
    answers.dietPreferences
  );
  const dailyAvailabilityLabel = getOptionLabel(
    "dailyAvailability",
    answers.dailyAvailability
  );
  const motivationLabel = getOptionLabel("motivation", answers.motivation);

  const priorities: string[] = [];
  const recommendations: FocusRecommendation[] = [];

  const needsFoodOrg =
    ["little_disorganized", "very_disorganized", "no_routine"].includes(
      answers.dietQuality
    ) ||
    [
      "organizing_meals",
      "irregular_hours",
      "choosing_foods",
      "overeating",
      "sweets",
    ].includes(answers.foodDifficulty) ||
    answers.mainObstacle === "disorganized_diet";

  if (needsFoodOrg) {
    priorities.push("a organização alimentar");
    recommendations.push({
      id: "nutrition",
      title: "Organização simples das refeições",
      description:
        answers.foodDifficulty === "sweets"
          ? "Planeia lanches práticos com fruta e proteína para reduzir a vontade súbita por doces ao longo do dia."
          : answers.foodDifficulty === "irregular_hours"
          ? "Define âncoras fixas para as tuas refeições principais, evitando longos intervalos sem comer."
          : "Prepara combinações equilibradas com vegetais, proteína magra e hidratos de carbono simples de gerir.",
    });
  } else {
    recommendations.push({
      id: "nutrition-keep",
      title: "Consistência nos pratos equilibrados",
      description:
        "Já tens uma boa base alimentar. Mantém variedade de cores no prato e reforça o consumo diário de frutas e legumes.",
    });
  }

  // Diet preferences acknowledgment
  const specificDiets = answers.dietPreferences.filter((p) => p !== "none");
  if (specificDiets.length > 0) {
    const names = getMultiOptionLabels("dietPreferences", specificDiets).join(", ");
    recommendations.push({
      id: "diet-pref",
      title: "Respeito pelas tuas preferências",
      description: `As sugestões de refeições foram alinhadas com as tuas escolhas alimentares (${names}).`,
    });
  }

  const lowWater =
    ["under_500ml", "500ml_1l", "1l_1_5l"].includes(answers.waterIntake) ||
    answers.foodDifficulty === "low_water";

  if (lowWater) {
    priorities.push("a hidratação diária");
    recommendations.push({
      id: "hydration",
      title: "Ritmo constante de água",
      description:
        "Começa o dia com um copo de água ao acordar e mantém uma garrafa visível durante o trabalho ou estudo para evoluir gradualmente.",
    });
  }

  const poorSleep =
    ["regular", "poor", "very_poor"].includes(answers.sleepQuality) ||
    ["under_5", "5_6"].includes(answers.sleepHours);

  if (poorSleep) {
    priorities.push("uma rotina de descanso");
    recommendations.push({
      id: "sleep",
      title: "Higiene do sono e recuperação",
      description:
        "Reservar 20 minutos antes de deitar para abrandar e afastar ecrãs ajuda a melhorar a disposição e as escolhas do dia seguinte.",
    });
  }

  const shortTime =
    answers.mainObstacle === "no_time" ||
    answers.routineChallenge === "no_time" ||
    ["10m", "15m", "20m"].includes(answers.dailyAvailability);

  const lowActivity =
    ["very_low", "low"].includes(answers.activityLevel) ||
    ["rarely", "none"].includes(answers.currentExercise) ||
    answers.mainObstacle === "low_activity";

  if (answers.activityPreference === "walking") {
    priorities.push("caminhadas graduais");
    recommendations.push({
      id: "activity",
      title: shortTime
        ? `Caminhadas curtas de ${dailyAvailabilityLabel}`
        : `Rotina de caminhadas (${dailyAvailabilityLabel}/dia)`,
      description:
        "Integra caminhadas confortáveis ao ar livre em horários fixos. Começar com leveza garante prazer e consistência real.",
    });
  } else if (answers.activityPreference === "home_workouts") {
    priorities.push("exercícios práticos em casa");
    recommendations.push({
      id: "activity",
      title: `Movimento em casa (${dailyAvailabilityLabel})`,
      description:
        "Sessões curtas com o peso do próprio corpo e alongamentos no teu espaço eliminam barreiras de deslocação e tempo.",
    });
  } else if (answers.activityPreference === "dancing") {
    priorities.push("movimento prazeroso com dança");
    recommendations.push({
      id: "activity",
      title: `Dança no teu ritmo (${dailyAvailabilityLabel})`,
      description:
        "Transforma o exercício num momento leve e motivador com playlists que aumentam a energia diária.",
    });
  } else if (lowActivity || shortTime) {
    priorities.push("uma rotina de movimento gradual");
    recommendations.push({
      id: "activity",
      title: shortTime
        ? `Micro-sessões diárias de ${dailyAvailabilityLabel}`
        : "Movimento progressivo sem sobrecarga",
      description:
        "Pequenos blocos diários de movimento — caminhar mais, subir escadas e alongar — criam uma base sólida para evoluíres com confiança.",
    });
  } else {
    recommendations.push({
      id: "activity",
      title: `${activityPreferenceLabel} com regularidade`,
      description: `Mantém a tua preferência por ${activityPreferenceLabel.toLowerCase()} durante cerca de ${dailyAvailabilityLabel.toLowerCase()} por dia, combinando esforço e recuperação.`,
    });
  }

  if (
    answers.motivation === "hard_discipline" ||
    answers.routineChallenge === "consistency" ||
    answers.mainObstacle === "no_motivation"
  ) {
    recommendations.push({
      id: "consistency",
      title: "Metas pequenas e acompanháveis",
      description:
        "Em vez de mudar tudo na primeira semana, escolhe apenas dois hábitos por dia e celebra cada conclusão.",
    });
  }

  const formattedPriorities =
    priorities.length === 0
      ? "a consistência dos teus hábitos equilibrados e o bem-estar diário"
      : priorities.length === 1
      ? priorities[0]
      : `${priorities.slice(0, -1).join(", ")} e ${
          priorities[priorities.length - 1]
        }`;

  const routineSummary = isUnder18
    ? `Como indicaste menos de 18 anos, o foco do Projecto Corpo Leve é apoiar o teu bem-estar geral com foco em ${formattedPriorities}, sem metas de perda de peso.`
    : `Com base nas tuas respostas, a tua experiência deve dar prioridade a ${formattedPriorities}, sempre ajustada à tua disponibilidade de ${dailyAvailabilityLabel.toLowerCase()} por dia.`;

  const ebookHighlights: string[] = [
    specificDiets.length > 0
      ? `Sugestões práticas adaptadas a: ${getMultiOptionLabels(
          "dietPreferences",
          specificDiets
        ).join(", ")}`
      : needsFoodOrg
      ? "Guia prático para organizar refeições simples da semana"
      : "Ideias para manter variedade e equilíbrio no prato",
    lowWater
      ? "Plano suave de hidratação distribuído ao longo do dia"
      : "Hábitos de energia, saciedade e consumo consciente",
    answers.activityPreference === "walking"
      ? "Sugestões de caminhadas progressivas para o teu ritmo"
      : answers.activityPreference === "home_workouts"
      ? "Sequências rápidas de exercícios em casa sem equipamento"
      : `Orientações para integrar ${activityPreferenceLabel.toLowerCase()} na rotina`,
  ];

  const dailyRoutineOutline = [
    {
      period: "Manhã",
      action: lowWater
        ? "Um copo de água ao acordar e um pequeno-almoço equilibrado."
        : "Hidratação inicial e 2 minutos de alongamentos leves.",
    },
    {
      period: "Meio do dia",
      action:
        answers.dailyRoutine === "sitting_work"
          ? "Pausa breve de movimento e prato colorido com vegetais."
          : "Refeição organizada com proteína, fibra e água fresca.",
    },
    {
      period: "Final de tarde",
      action: `${
        answers.activityPreference === "undecided"
          ? "Caminhada leve"
          : activityPreferenceLabel
      } durante ${dailyAvailabilityLabel.toLowerCase()}.`,
    },
    {
      period: "Noite",
      action: poorSleep
        ? "Jantar leve e rotina tranquila sem ecrãs antes de dormir."
        : "Fechar o dia com descanso adequado e planeamento simples de amanhã.",
    },
  ];

  return {
    isUnder18,
    genderLabel,
    ageLabel,
    currentWeightLabel,
    heightLabel,
    goalLabel,
    activityPreferenceLabel,
    mainObstacleLabel,
    dietProfileLabel,
    dietPreferencesLabels,
    dailyAvailabilityLabel,
    motivationLabel,
    routineSummary,
    recommendations: recommendations.slice(0, 4),
    ebookHighlights,
    dailyRoutineOutline,
    safetyNotice: isUnder18
      ? "Nota importante: para menores de 18 anos não definimos metas de emagrecimento."
      : undefined,
  };
}
