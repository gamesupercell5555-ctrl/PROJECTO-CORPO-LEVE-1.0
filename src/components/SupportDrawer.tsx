import {
  AlertCircle,
  Bot,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SupportTab } from "../data/contact";
import { buildWhatsAppUrl, OFFICIAL_CONTACTS } from "../data/contact";
import { TikTokIcon, WhatsAppIcon } from "./ChannelIcons";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "O que inclui o e-book?",
  "Como funciona o programa?",
  "Dicas de alimentação equilibrada",
  "Como fazer os exercícios em casa?",
];

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

interface SupportDrawerProps {
  isOpen: boolean;
  activeTab: SupportTab;
  onTabChange: (tab: SupportTab) => void;
  onClose: () => void;
  contextSummary?: {
    gender?: string;
    goal?: string;
    activityPreference?: string;
    dietProfile?: string;
  };
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
}

export function SupportDrawer({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  contextSummary,
  messages,
  onMessagesChange,
}: SupportDrawerProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [whatsappDraft, setWhatsappDraft] = useState<string>(
    OFFICIAL_CONTACTS.whatsappDefaultMessage
  );

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && activeTab === "assistant") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTab, isOpen, messages, sending, aiError]);

  useEffect(() => {
    if (isOpen && activeTab === "assistant") {
      const t = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(t);
    }
  }, [activeTab, isOpen]);

  if (!isOpen) return null;

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    onMessagesChange(nextHistory);
    setInput("");
    setAiError(null);
    setSending(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: contextSummary,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error ||
            "O assistente virtual não está disponível neste momento."
        );
      }

      onMessagesChange([
        ...nextHistory,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Não foi possível contactar o assistente virtual agora.";
      setAiError(msg);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleResetChat = () => {
    setAiError(null);
    onMessagesChange([
      {
        id: "greeting-initial",
        role: "assistant",
        content: OFFICIAL_CONTACTS.assistantGreeting,
      },
    ]);
  };

  const whatsappHref = buildWhatsAppUrl(whatsappDraft);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Atendimento Projecto Corpo Leve"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Fechar atendimento"
        onClick={onClose}
        className="absolute inset-0 bg-[#14532D]/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-white shadow-2xl">
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-3 bg-[#14532D] px-5 py-4 text-white">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#E8F5E9]/85 uppercase">
              Projecto Corpo Leve
            </p>
            <h2 className="truncate text-base font-bold">
              {activeTab === "assistant"
                ? OFFICIAL_CONTACTS.assistantName
                : activeTab === "whatsapp"
                ? "SUPORTE VIA WHATSAPP"
                : "NOSSO TIKTOK OFICIAL"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel e voltar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Channel Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Canais de atendimento"
          className="grid grid-cols-3 gap-1.5 border-b border-[#DCE8DE] bg-[#F3FAF4] p-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "assistant"}
            onClick={() => onTabChange("assistant")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
              activeTab === "assistant"
                ? "bg-[#238B45] text-white shadow-xs"
                : "text-[#14532D] hover:bg-[#E8F5E9]"
            }`}
          >
            <Bot className="h-3.5 w-3.5 shrink-0" />
            <span>Assistente IA</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "whatsapp"}
            onClick={() => onTabChange("whatsapp")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
              activeTab === "whatsapp"
                ? "bg-[#238B45] text-white shadow-xs"
                : "text-[#14532D] hover:bg-[#E8F5E9]"
            }`}
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "tiktok"}
            onClick={() => onTabChange("tiktok")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
              activeTab === "tiktok"
                ? "bg-[#14532D] text-white shadow-xs"
                : "text-[#14532D] hover:bg-[#E8F5E9]"
            }`}
          >
            <TikTokIcon className="h-3.5 w-3.5 shrink-0" />
            <span>TikTok</span>
          </button>
        </div>

        {/* Tab 1: AI ASSISTANT */}
        {activeTab === "assistant" && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-[#E8F5E9] bg-white px-4 py-2 text-[11px] text-[#718078]">
              <span>Respostas sobre e-book, exercícios e rotina</span>
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="inline-flex items-center gap-1 font-medium text-[#238B45] hover:text-[#14532D]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Limpar
                </button>
              )}
            </div>

            {/* Messages list */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F3FAF4]/60 px-4 py-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#238B45] text-white">
                        <Bot className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div
                      className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-br-sm bg-[#238B45] text-white"
                          : "rounded-bl-sm border border-[#DCE8DE] bg-white text-[#183325] shadow-[0_2px_8px_-6px_rgba(20,83,45,0.2)]"
                      }`}
                    >
                      {isUser ? msg.content : renderFormattedText(msg.content)}
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-end gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#238B45] text-white">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#DCE8DE] bg-white px-4 py-2.5 text-xs text-[#718078]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#238B45]" />
                    A preparar resposta...
                  </div>
                </div>
              )}

              {/* Explicit error + immediate WhatsApp human fallback */}
              {aiError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#238B45]/25 bg-[#E8F5E9] p-4 text-xs text-[#183325]"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#14532D]" />
                    <div className="space-y-2.5">
                      <p className="font-semibold text-[#14532D]">
                        Assistente virtual temporariamente indisponível
                      </p>
                      <p className="leading-relaxed text-[#183325]">{aiError}</p>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#238B45] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D]"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        FALAR COM O NOSSO SUPORTE
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick suggestion chips on fresh chat */}
              {messages.length <= 1 && !sending && (
                <div className="pt-2">
                  <p className="mb-2 text-[11px] font-medium text-[#718078]">
                    Perguntas frequentes:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuestion(prompt)}
                        className="rounded-full border border-[#DCE8DE] bg-white px-3 py-1.5 text-xs font-medium text-[#14532D] transition-colors hover:border-[#238B45] hover:bg-[#E8F5E9]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-[#DCE8DE] bg-white p-3.5"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={800}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escreve a tua dúvida..."
                  disabled={sending}
                  className="h-11 flex-1 rounded-xl border border-[#DCE8DE] bg-[#F3FAF4] px-3.5 text-sm text-[#183325] placeholder:text-[#8E9E94] focus:border-[#238B45] focus:bg-white focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Enviar pergunta"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#238B45] text-white transition-colors hover:bg-[#14532D] disabled:cursor-not-allowed disabled:bg-[#B8CDBE]"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-[#718078]">
                Prefere atendimento humano?{" "}
                <button
                  type="button"
                  onClick={() => onTabChange("whatsapp")}
                  className="font-semibold text-[#238B45] underline underline-offset-2 hover:text-[#14532D]"
                >
                  Abrir WhatsApp
                </button>
              </p>
            </form>
          </div>
        )}

        {/* Tab 2: WHATSAPP HUMAN SUPPORT */}
        {activeTab === "whatsapp" && (
          <div className="flex-1 overflow-y-auto bg-[#F3FAF4]/55 p-5">
            <div className="rounded-3xl border border-[#DCE8DE] bg-white p-6 shadow-[0_12px_30px_-20px_rgba(20,83,45,0.18)]">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#238B45]">
                  <WhatsAppIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#238B45] uppercase">
                    Atendimento Humano
                  </p>
                  <p className="text-lg font-bold text-[#14532D] tabular-nums">
                    {OFFICIAL_CONTACTS.whatsappDisplay}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#718078]">
                Fala diretamente com a equipa do Projecto Corpo Leve. Podes
                editar a mensagem abaixo antes de abrir o WhatsApp.
              </p>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="whatsapp-message-input"
                    className="text-xs font-semibold text-[#183325]"
                  >
                    Tua mensagem
                  </label>
                  {whatsappDraft !== OFFICIAL_CONTACTS.whatsappDefaultMessage && (
                    <button
                      type="button"
                      onClick={() =>
                        setWhatsappDraft(
                          OFFICIAL_CONTACTS.whatsappDefaultMessage
                        )
                      }
                      className="text-[11px] font-medium text-[#238B45] hover:text-[#14532D]"
                    >
                      Repor mensagem
                    </button>
                  )}
                </div>
                <textarea
                  id="whatsapp-message-input"
                  rows={4}
                  maxLength={600}
                  value={whatsappDraft}
                  onChange={(e) => setWhatsappDraft(e.target.value)}
                  className="w-full resize-none rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] p-3.5 text-sm leading-relaxed text-[#183325] focus:border-[#238B45] focus:bg-white focus:outline-none"
                />
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#238B45] px-5 text-sm font-semibold tracking-wide text-white shadow-[0_12px_26px_-12px_rgba(35,139,69,0.55)] transition-colors hover:bg-[#14532D]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                FALAR COM O NOSSO SUPORTE
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              <p className="mt-3 text-center font-mono text-[11px] text-[#718078]">
                {OFFICIAL_CONTACTS.whatsappBaseUrl}
              </p>
            </div>

            {/* Official WhatsApp Group Card */}
            <div className="mt-4 rounded-3xl border border-[#DCE8DE] bg-white p-6 shadow-[0_12px_30px_-20px_rgba(20,83,45,0.18)]">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#14532D]">
                  <Users className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#238B45] uppercase">
                    Comunidade Oficial
                  </p>
                  <p className="text-base font-bold text-[#14532D]">
                    Grupo no WhatsApp
                  </p>
                </div>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-[#718078]">
                {OFFICIAL_CONTACTS.whatsappGroupMessage}
              </p>

              <a
                href={OFFICIAL_CONTACTS.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#14532D] px-5 text-sm font-semibold tracking-wide text-white shadow-[0_12px_26px_-12px_rgba(20,83,45,0.45)] transition-colors hover:bg-[#238B45]"
              >
                <WhatsAppIcon className="h-4.5 w-4.5" />
                ENTRAR NO GRUPO WHATSAPP
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            </div>
          </div>
        )}

        {/* Tab 3: OFFICIAL TIKTOK */}
        {activeTab === "tiktok" && (
          <div className="flex-1 overflow-y-auto bg-[#F3FAF4]/55 p-5">
            <div className="rounded-3xl border border-[#DCE8DE] bg-white p-6 text-center shadow-[0_12px_30px_-20px_rgba(20,83,45,0.18)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#14532D] text-white shadow-md">
                <TikTokIcon className="h-8 w-8" />
              </div>

              <p className="mt-4 text-[11px] font-semibold tracking-[0.12em] text-[#238B45] uppercase">
                Perfil Oficial
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#14532D]">
                {OFFICIAL_CONTACTS.tiktokHandle}
              </h3>

              <p className="mx-auto mt-3 max-w-[30ch] text-sm leading-relaxed text-[#718078]">
                {OFFICIAL_CONTACTS.tiktokMessage}
              </p>

              <a
                href={OFFICIAL_CONTACTS.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#14532D] px-5 text-sm font-semibold tracking-wide text-white shadow-[0_12px_26px_-12px_rgba(20,83,45,0.5)] transition-colors hover:bg-[#238B45]"
              >
                <TikTokIcon className="h-5 w-5" />
                SEGUE-NOS NO TIKTOK
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              <p className="mt-3 font-mono text-[11px] text-[#718078]">
                {OFFICIAL_CONTACTS.tiktokUrl}
              </p>
            </div>
          </div>
        )}

        {/* Drawer footer reminding user progress is preserved */}
        <div className="border-t border-[#DCE8DE] bg-white px-5 py-3 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#238B45] transition-colors hover:text-[#14532D]"
          >
            Fechar e continuar de onde paraste
          </button>
        </div>
      </aside>
    </div>
  );
}
