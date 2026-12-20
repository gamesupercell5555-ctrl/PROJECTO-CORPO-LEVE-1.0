export type MotionStyle =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "drift-up";

export type AspectRatioMode = "16:9" | "9:16";

export interface SceneItem {
  id: string;
  order: number;
  title: string;
  kicker: string;
  caption: string;
  startSec: number;
  endSec: number;
  imageUrl: string | null;
  focalX: number; // 0..1 for portrait smart-cropping
  focalY: number; // 0..1
  motion: MotionStyle;
  motionLabel: string;
  isOutro?: boolean;
}

export interface NarrationCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  profile: string;
}

export const TOTAL_DURATION_SEC = 30.0;

export const DEFAULT_NARRATION_SCRIPT =
  "Está na hora de cuidar de si e transformar os seus hábitos! Bem-vindo ao Projecto Corpo Leve, um espaço dedicado a homens e mulheres que desejam emagrecer de forma saudável, melhorar a sua autoestima e conquistar mais qualidade de vida. Aqui encontrará dicas, alimentação equilibrada, exercícios e orientação para começar a sua transformação. O seu primeiro passo começa aqui. Projecto Corpo Leve!";

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: "Kore", name: "Kore", profile: "Feminina · Calorosa e firme" },
  { id: "Zephyr", name: "Zephyr", profile: "Feminina · Leve e serena" },
  { id: "Charon", name: "Charon", profile: "Masculina · Elegante e profunda" },
  { id: "Puck", name: "Puck", profile: "Masculina · Dinâmica e próxima" },
  { id: "Fenrir", name: "Fenrir", profile: "Masculina · Motivacional" },
];

export const TONE_OPTIONS = [
  {
    id: "inspirational",
    label: "Motivacional e elegante",
    stylePrompt:
      "Warm, inspiring, refined commercial narrator in Portuguese, clear calm articulation, confident natural pacing to fit around 24 seconds",
  },
  {
    id: "serene",
    label: "Serena e acolhedora",
    stylePrompt:
      "Soft, empathetic, trustworthy wellness guide voice in Portuguese, serene smooth rhythm, inviting tone",
  },
  {
    id: "energetic",
    label: "Vibrante e enérgica",
    stylePrompt:
      "Upbeat, joyful, motivating fitness campaign voice in Portuguese, bright smile in the voice, crisp rhythm",
  },
];

export const INITIAL_SCENES: SceneItem[] = [
  {
    id: "scene-1",
    order: 1,
    title: "Despertar e cuidado pessoal",
    kicker: "Hábitos matinais",
    caption: "Está na hora de cuidar de si e transformar os seus hábitos.",
    startSec: 0.0,
    endSec: 4.2,
    imageUrl: "/src/assets/images/scene_morning_habit_1797704207243.jpg",
    focalX: 0.52,
    focalY: 0.36,
    motion: "zoom-in",
    motionLabel: "Aproximação suave",
  },
  {
    id: "scene-2",
    order: 2,
    title: "Diversidade e movimento ao ar livre",
    kicker: "Homens e mulheres reais",
    caption: "Bem-vindo ao Projecto Corpo Leve.",
    startSec: 4.2,
    endSec: 8.6,
    imageUrl: "/src/assets/images/scene_park_community_1797704207584.jpg",
    focalX: 0.5,
    focalY: 0.42,
    motion: "pan-right",
    motionLabel: "Panorâmica lateral",
  },
  {
    id: "scene-3",
    order: 3,
    title: "Alimentação equilibrada",
    kicker: "Nutrição consciente",
    caption: "Dicas e alimentação equilibrada para o seu dia a dia.",
    startSec: 8.6,
    endSec: 12.8,
    imageUrl: "/src/assets/images/scene_healthy_nutrition_1797704210246.jpg",
    focalX: 0.54,
    focalY: 0.5,
    motion: "zoom-out",
    motionLabel: "Afastamento editorial",
  },
  {
    id: "scene-4",
    order: 4,
    title: "Exercício acessível e real",
    kicker: "Força e consistência",
    caption: "Exercícios e orientação para emagrecer de forma saudável.",
    startSec: 12.8,
    endSec: 17.0,
    imageUrl: "/src/assets/images/scene_home_workout_1797704209372.jpg",
    focalX: 0.54,
    focalY: 0.32,
    motion: "zoom-in",
    motionLabel: "Aproximação suave",
  },
  {
    id: "scene-5",
    order: 5,
    title: "Autoestima e bem-estar",
    kicker: "Equilíbrio interior",
    caption: "Melhore a sua autoestima e conquiste mais qualidade de vida.",
    startSec: 17.0,
    endSec: 21.0,
    imageUrl: "/src/assets/images/scene_yoga_wellness_1797704209172.jpg",
    focalX: 0.48,
    focalY: 0.4,
    motion: "pan-left",
    motionLabel: "Deslize sereno",
  },
  {
    id: "scene-6",
    order: 6,
    title: "Alegria da transformação",
    kicker: "O seu primeiro passo",
    caption: "O seu primeiro passo começa aqui.",
    startSec: 21.0,
    endSec: 24.6,
    imageUrl: "/src/assets/images/scene_transformation_joy_1797704212046.jpg",
    focalX: 0.52,
    focalY: 0.34,
    motion: "drift-up",
    motionLabel: "Elevação luminosa",
  },
  {
    id: "scene-outro",
    order: 7,
    title: "Logótipo e assinatura final",
    kicker: "Encerramento",
    caption: "A sua transformação começa hoje!",
    startSec: 24.6,
    endSec: 30.0,
    imageUrl: null,
    focalX: 0.5,
    focalY: 0.5,
    motion: "zoom-in",
    motionLabel: "Revelação tipográfica",
    isOutro: true,
  },
];

/**
 * Splits any Portuguese narration script into evenly paced editorial subtitle cues
 * stretched across the speech window (0.35s → endSec).
 */
export function buildNarrationCues(
  script: string,
  speechStartSec = 0.35,
  speechEndSec = 26.8
): NarrationCue[] {
  const cleaned = script.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  // Split primarily on sentence endings, then split long sentences at commas for broadcast legibility.
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const phrases: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= 68) {
      phrases.push(sentence);
      continue;
    }
    const commaParts = sentence
      .split(/(?<=,)\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    let buffer = "";
    for (const part of commaParts) {
      if (!buffer) {
        buffer = part;
      } else if ((buffer + " " + part).length <= 68) {
        buffer = `${buffer} ${part}`;
      } else {
        phrases.push(buffer);
        buffer = part;
      }
    }
    if (buffer) phrases.push(buffer);
  }

  const totalChars = phrases.reduce((sum, p) => sum + Math.max(p.length, 8), 0);
  const windowDuration = Math.max(speechEndSec - speechStartSec, 4);

  let cursor = speechStartSec;
  return phrases.map((text, idx) => {
    const share = Math.max(text.length, 8) / totalChars;
    const dur = share * windowDuration;
    const startSec = cursor;
    const endSec = idx === phrases.length - 1 ? speechEndSec : cursor + dur;
    cursor = endSec;
    return {
      id: `cue-${idx}`,
      startSec,
      endSec,
      text,
    };
  });
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.min(seconds, TOTAL_DURATION_SEC));
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
