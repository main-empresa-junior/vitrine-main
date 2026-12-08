'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import { useOverlay } from '@/hooks/useOverlay';
import { CHAT_TIMING } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';

const ChatPanel = dynamic(
  () => import('@/components/assistant/ChatPanel').then((module) => module.ChatPanel),
  { ssr: false },
);

const CHAT_ID = 'orbi-chat';

// O botão "?" do canto: abre o chat com o Orbi e mostra um convite ao passar o mouse ou focar.
export function OrbiCorner() {
  const [isChatOpen, setIsChatOpen] = useOverlay('chat');
  const [isPanelMounted, setIsPanelMounted] = useState(false);
  const helpButtonRef = useRef<HTMLButtonElement>(null);

  // O painel continua montado enquanto esmaece ao fechar.
  if (isChatOpen && !isPanelMounted) setIsPanelMounted(true);

  useEffect(() => {
    if (isChatOpen || !isPanelMounted) return;
    const timer = setTimeout(() => setIsPanelMounted(false), CHAT_TIMING.cornerSwapMs);
    return () => clearTimeout(timer);
  }, [isChatOpen, isPanelMounted]);

  useEffect(() => {
    if (!isChatOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') closeChat();
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  });

  function closeChat() {
    setIsChatOpen(false);
    // O foco só volta ao "?" depois que ele terminou de reaparecer.
    setTimeout(() => helpButtonRef.current?.focus(), CHAT_TIMING.cornerSwapMs);
  }

  return (
    <>
      <div
        data-help-corner
        inert={isChatOpen}
        aria-hidden={isChatOpen || undefined}
        className={cn(
          'group fixed right-4 bottom-4 z-40 transition duration-200 ease-out-soft sm:right-8 sm:bottom-6',
          isChatOpen && 'pointer-events-none translate-y-4 scale-90 opacity-0',
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-full me-3 translate-x-1.5 -translate-y-1/2 rounded-field border border-border bg-space-950/90 px-3 py-2 text-small font-semibold whitespace-nowrap text-foreground opacity-0 transition duration-200 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100"
        >
          Dúvidas? Fale com o Orbi
        </span>
        <button
          ref={helpButtonRef}
          type="button"
          onClick={() => setIsChatOpen(true)}
          aria-expanded={isChatOpen}
          aria-controls={isChatOpen ? CHAT_ID : undefined}
          aria-label="Tirar uma dúvida com o Orbi"
          className="flex size-14 items-center justify-center rounded-full bg-brand-violet font-display text-heading font-bold text-white transition duration-200 hover:brightness-90"
        >
          ?
        </button>
      </div>
      {isPanelMounted && (
        <ChatPanel
          id={CHAT_ID}
          isLeaving={!isChatOpen}
          onClose={closeChat}
          onLeaveForSection={() => setIsChatOpen(false)}
        />
      )}
    </>
  );
}
