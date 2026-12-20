import { Bot, ChevronDown, Menu, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { SupportTab } from "../data/contact";
import { OFFICIAL_CONTACTS } from "../data/contact";
import { TikTokIcon, WhatsAppIcon } from "./ChannelIcons";

interface TopContactBarProps {
  onOpenSupport: (tab: SupportTab) => void;
}

export function TopContactBar({ onOpenSupport }: TopContactBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleOpenTab = (tab: SupportTab) => {
    setMobileMenuOpen(false);
    onOpenSupport(tab);
  };

  return (
    <div className="sticky top-0 z-40 border-b border-[#238B45]/40 bg-[#14532D] text-white shadow-[0_6px_18px_-12px_rgba(20,83,45,0.55)]">
      <div className="mx-auto flex h-12 max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left label */}
        <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.11em] text-[#E8F5E9] uppercase whitespace-nowrap shrink-0">
          <span
            className="inline-block h-2 w-2 rounded-full bg-[#43A66A]"
            aria-hidden="true"
          />
          Contacto e Redes Sociais
        </span>

        {/* Desktop quick links */}
        <nav
          aria-label="Contacto e Redes Sociais"
          className="hidden items-center gap-2 md:flex"
        >
          <button
            type="button"
            onClick={() => handleOpenTab("assistant")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#238B45] whitespace-nowrap shrink-0"
          >
            <Bot className="h-3.5 w-3.5 text-[#E8F5E9]" />
            Assistente Virtual IA
          </button>

          <button
            type="button"
            onClick={() => handleOpenTab("whatsapp")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#238B45] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#43A66A] whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-white" />
            Suporte via WhatsApp
          </button>

          <a
            href={OFFICIAL_CONTACTS.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`${OFFICIAL_CONTACTS.tiktokHandle} — ${OFFICIAL_CONTACTS.tiktokMessage}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#14532D] whitespace-nowrap shrink-0"
          >
            <TikTokIcon className="h-3.5 w-3.5" />
            Nosso TikTok
          </a>
        </nav>

        {/* Mobile expandable menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-contact-menu"
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold text-white transition-colors hover:bg-[#238B45] md:hidden whitespace-nowrap shrink-0"
        >
          {mobileMenuOpen ? (
            <>
              <X className="h-3.5 w-3.5" />
              Fechar
            </>
          ) : (
            <>
              <Menu className="h-3.5 w-3.5" />
              Menu
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Mobile expandable dropdown */}
      {mobileMenuOpen && (
        <div
          id="mobile-contact-menu"
          className="border-t border-[#238B45]/30 bg-white px-4 py-3 text-[#183325] shadow-lg md:hidden"
        >
          <div className="mx-auto flex max-w-[640px] flex-col gap-2">
            <button
              type="button"
              onClick={() => handleOpenTab("assistant")}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] px-3.5 py-2.5 text-left transition-colors hover:border-[#238B45] hover:bg-[#E8F5E9]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#238B45] text-white">
                <Bot className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold tracking-wide text-[#14532D] uppercase">
                  1. Assistente Virtual IA
                </span>
                <span className="block text-[11px] text-[#718078]">
                  Tira dúvidas sobre e-book, exercícios e rotina
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTab("whatsapp")}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] px-3.5 py-2.5 text-left transition-colors hover:border-[#238B45] hover:bg-[#E8F5E9]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#238B45] text-white">
                <WhatsAppIcon className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold tracking-wide text-[#14532D] uppercase">
                  2. Suporte via WhatsApp
                </span>
                <span className="block text-[11px] text-[#718078]">
                  Atendimento humano · {OFFICIAL_CONTACTS.whatsappDisplay}
                </span>
              </span>
            </button>

            <a
              href={OFFICIAL_CONTACTS.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] px-3.5 py-2.5 text-left transition-colors hover:border-[#14532D] hover:bg-[#E8F5E9]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14532D] text-white">
                <TikTokIcon className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold tracking-wide text-[#14532D] uppercase">
                  3. Segue-nos no TikTok · {OFFICIAL_CONTACTS.tiktokHandle}
                </span>
                <span className="block text-[11px] text-[#718078]">
                  {OFFICIAL_CONTACTS.tiktokMessage}
                </span>
              </span>
            </a>

            <a
              href={OFFICIAL_CONTACTS.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#DCE8DE] bg-[#F3FAF4] px-3.5 py-2.5 text-left transition-colors hover:border-[#238B45] hover:bg-[#E8F5E9]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#238B45] text-white">
                <Users className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold tracking-wide text-[#14532D] uppercase">
                  4. Grupo Oficial WhatsApp
                </span>
                <span className="block text-[11px] text-[#718078]">
                  Entra na comunidade Corpo Leve
                </span>
              </span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
