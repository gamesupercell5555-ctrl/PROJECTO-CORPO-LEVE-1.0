import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_VOICES = new Set(["Kore", "Zephyr", "Charon", "Fenrir", "Puck"]);
const ALLOWED_LANGUAGES = new Set(["pt-PT", "pt-BR"]);

// Shared Gemini client for text assistance (default Interactions API).
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Audio TTS requires apiVersion: "v1beta".
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// In-memory cache so repeated requests for the exact same script/voice resolve instantaneously.
const narrationCache = new Map<string, { audioBase64: string; mimeType: string }>();

// Simple in-memory per-IP rate limiter for the AI assistant route.
const assistantRateLimit = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

function checkAssistantRateLimit(ipKey: string): boolean {
  const now = Date.now();
  const entry = assistantRateLimit.get(ipKey);
  if (!entry || now > entry.resetAt) {
    if (assistantRateLimit.size > 500) {
      assistantRateLimit.clear();
    }
    assistantRateLimit.set(ipKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

const ASSISTANT_SYSTEM_INSTRUCTION = `És o Assistente Corpo Leve, o assistente virtual oficial do PROJECTO CORPO LEVE.
Responde sempre em português natural, claro, acolhedor e motivacional (variante portuguesa/moçambicana, tratando o utilizador por "tu").
Mantém as respostas diretas, organizadas e úteis (normalmente 2 a 4 parágrafos curtos ou pontos simples com hífen). Não uses formatação Markdown como asteriscos (**) ou cardinal (#).

O que sabes sobre o PROJECTO CORPO LEVE:
- É uma experiência digital personalizada dedicada ao emagrecimento saudável, alimentação equilibrada, bem-estar e criação de hábitos sustentáveis para homens e mulheres.
- Funcionamento do programa: o utilizador responde a um questionário guiado de 26 perguntas sobre perfil, objetivos, alimentação, movimento e rotina. No final recebe o seu Perfil Corpo Leve personalizado, uma avaliação opcional de 5 estrelas, um vídeo motivacional com voz feminina em português e acesso ao resumo do E-book, à Rotina diária sugerida e ao Mini App de Auxílio de Exercícios.
- E-book Corpo Leve: guia prático com estratégias de hábitos saudáveis, organização de refeições equilibradas, dicas de hidratação e pequenas mudanças graduais adaptadas ao dia a dia.
- Mini App de Auxílio de Exercícios: ferramenta prática com temporizador guiado, descanso automático e treinos em casa (aquecimento, força, cardio leve e alongamento) com níveis suave, equilibrado e ativo, sem equipamento obrigatório.
- Alimentação equilibrada: incentiva escolhas conscientes, hidratação, refeições regulares e respeito pelas preferências alimentares do utilizador (como baixa em carboidratos, vegetariana, sem lactose ou sem glúten).
- Atendimento humano oficial: WhatsApp +258 840 316 948 (https://wa.me/258840316948).
- Grupo oficial no WhatsApp (comunidade): https://chat.whatsapp.com/INn4mFQ2aM5Dh1y39cvwOQ?s=cl&p=a&iam=2
- TikTok oficial: @corpo.leve.ofc (https://www.tiktok.com/@corpo.leve.ofc) para dicas, conteúdos e novidades.
- Link oficial de pagamento/compra (EscalePay): https://checkout.escalepay.com/2109624

Regras importantes de segurança:
- Nunca faças diagnósticos médicos, não prescrevas medicamentos nem prometas perdas de peso extremas ou prazos garantidos.
- Para questões clínicas, doenças, gravidez, uso de medicação ou dúvidas para menores de 18 anos, recomenda sempre acompanhamento com médico ou nutricionista.
- Se a pergunta envolver suporte humano, confirmação de pedido, acesso manual ou assuntos fora do teu alcance, orienta o utilizador a falar com a equipa no WhatsApp oficial (+258 840 316 948).
- Nunca peças senhas, dados bancários ou informações pessoais sensíveis.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/narration", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            "A chave de API do Gemini não está configurada no servidor. Verifique o painel de segredos.",
        });
        return;
      }

      const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      const rawVoice = typeof req.body?.voice === "string" ? req.body.voice : "Kore";
      const rawLanguage = typeof req.body?.language === "string" ? req.body.language : "pt-PT";
      const rawStyle =
        typeof req.body?.style === "string"
          ? req.body.style.trim().slice(0, 180)
          : "Warm, inspiring, confident wellness commercial narrator, clear natural pacing";

      if (!rawText) {
        res.status(400).json({ error: "O texto da narração não pode estar vazio." });
        return;
      }
      if (rawText.length > 1400) {
        res.status(400).json({ error: "O texto da narração excede o limite de 1400 caracteres." });
        return;
      }

      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : "Kore";
      const language = ALLOWED_LANGUAGES.has(rawLanguage) ? rawLanguage : "pt-PT";
      const cacheKey = `${language}::${voice}::${rawStyle}::${rawText}`;

      const cached = narrationCache.get(cacheKey);
      if (cached) {
        res.json({ ...cached, cached: true });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: rawText,
            annotations: [
              {
                type: "speech_metadata",
                style: rawStyle,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: "O serviço de narração não devolveu áudio. Tente novamente.",
        });
        return;
      }

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      };

      if (narrationCache.size >= 16) {
        const firstKey = narrationCache.keys().next().value;
        if (firstKey) {
          narrationCache.delete(firstKey);
        }
      }
      narrationCache.set(cacheKey, payload);

      res.json({ ...payload, cached: false });
    } catch (err) {
      console.error("Erro ao gerar narração TTS:", err);
      const message =
        err instanceof Error ? err.message : "Erro inesperado ao gerar narração.";
      const isAuth =
        message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED");
      const isQuota = message.includes("RESOURCE_EXHAUSTED");

      if (isAuth) {
        res.status(403).json({
          error:
            "Chave de API inválida ou sem permissão. Verifique a configuração em Settings > Secrets.",
        });
        return;
      }
      if (isQuota) {
        res.status(429).json({
          error:
            "Limite de pedidos atingido temporariamente. Aguarde alguns instantes e tente novamente.",
        });
        return;
      }

      res.status(500).json({
        error: "Não foi possível gerar a narração neste momento. Tente novamente.",
      });
    }
  });

  app.post("/api/assistant", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            "O serviço de inteligência artificial não está configurado neste momento. Podes falar imediatamente com a nossa equipa pelo WhatsApp.",
          fallbackToWhatsApp: true,
        });
        return;
      }

      const ipKey = req.ip || req.socket.remoteAddress || "unknown";
      if (!checkAssistantRateLimit(ipKey)) {
        res.status(429).json({
          error:
            "Recebemos muitas perguntas seguidas. Aguarda alguns segundos ou fala connosco pelo WhatsApp.",
          fallbackToWhatsApp: true,
        });
        return;
      }

      const rawMessages = req.body?.messages;
      if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
        res.status(400).json({
          error: "Escreve uma pergunta para que eu possa ajudar.",
        });
        return;
      }

      const sanitizedHistory: Array<{ role: "user" | "assistant"; text: string }> = [];
      for (const item of rawMessages.slice(-10)) {
        if (!item || typeof item !== "object") continue;
        const role =
          (item as { role?: unknown }).role === "assistant" ? "assistant" : "user";
        const content =
          typeof (item as { content?: unknown }).content === "string"
            ? (item as { content: string }).content.trim().slice(0, 800)
            : "";
        if (content) {
          sanitizedHistory.push({ role, text: content });
        }
      }

      const lastTurn = sanitizedHistory[sanitizedHistory.length - 1];
      if (!lastTurn || lastTurn.role !== "user") {
        res.status(400).json({
          error: "A última mensagem enviada precisa de conter a tua pergunta.",
        });
        return;
      }

      // Optional non-PII profile context from the user's quiz choices
      const ctxObj =
        req.body?.context && typeof req.body.context === "object"
          ? (req.body.context as Record<string, unknown>)
          : null;
      const contextLines: string[] = [];
      if (ctxObj) {
        if (typeof ctxObj.gender === "string" && ctxObj.gender.trim()) {
          contextLines.push(`Perfil: ${ctxObj.gender.trim().slice(0, 40)}`);
        }
        if (typeof ctxObj.goal === "string" && ctxObj.goal.trim()) {
          contextLines.push(`Objetivo: ${ctxObj.goal.trim().slice(0, 80)}`);
        }
        if (
          typeof ctxObj.activityPreference === "string" &&
          ctxObj.activityPreference.trim()
        ) {
          contextLines.push(
            `Atividade preferida: ${ctxObj.activityPreference.trim().slice(0, 80)}`
          );
        }
        if (typeof ctxObj.dietProfile === "string" && ctxObj.dietProfile.trim()) {
          contextLines.push(
            `Preferência alimentar: ${ctxObj.dietProfile.trim().slice(0, 120)}`
          );
        }
      }

      const systemInstruction =
        contextLines.length > 0
          ? `${ASSISTANT_SYSTEM_INSTRUCTION}\n\nContexto opcional do utilizador nesta sessão:\n- ${contextLines.join("\n- ")}`
          : ASSISTANT_SYSTEM_INSTRUCTION;

      // Format conversation transcript as clean plain text input for stateless single-call generation
      const transcript =
        sanitizedHistory.length === 1
          ? lastTurn.text
          : sanitizedHistory
              .map((m) => `${m.role === "user" ? "Utilizador" : "Assistente"}: ${m.text}`)
              .join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: transcript,
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error:
            "Não consegui gerar uma resposta agora. Podes tentar novamente ou falar com o nosso suporte no WhatsApp.",
          fallbackToWhatsApp: true,
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error("Erro ao consultar Assistente Corpo Leve:", err);
      const message = err instanceof Error ? err.message : "";
      const isAuth =
        message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED");
      const isQuota = message.includes("RESOURCE_EXHAUSTED");

      if (isAuth) {
        res.status(403).json({
          error:
            "O assistente virtual está indisponível por configuração. Fala diretamente com a nossa equipa pelo WhatsApp.",
          fallbackToWhatsApp: true,
        });
        return;
      }
      if (isQuota) {
        res.status(429).json({
          error:
            "O limite temporário do assistente foi atingido. Podes tentar daqui a pouco ou falar já connosco pelo WhatsApp.",
          fallbackToWhatsApp: true,
        });
        return;
      }

      res.status(500).json({
        error:
          "Não foi possível ligar ao assistente virtual neste momento. Usa o botão abaixo para falar connosco no WhatsApp.",
        fallbackToWhatsApp: true,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Aplicação ainda não compilada.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Projecto Corpo Leve ativo em http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Falha ao iniciar o servidor:", err);
  process.exit(1);
});
