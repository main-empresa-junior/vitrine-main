'use client';

import { type RefObject, useEffect } from 'react';

import type { JourneyState } from './journey';
import {
  createWheelGesture,
  decideWheel,
  STEP_SETTLE_MS,
  stepTarget,
  SWIPE_MIN_PX,
} from './stop-stepping';

// Tolerância para a barra de endereço do celular, que muda a altura da janela ao rolar.
const VIEWPORT_TOLERANCE_PX = 2;

// Painéis com rolagem própria (chat do Orbi, menu, diálogos) rolam por conta deles.
const OWN_SCROLL_SELECTOR = 'dialog, [data-own-scroll]';

function startsInOwnScroll(event: Event): boolean {
  return event.target instanceof Element && event.target.closest(OWN_SCROLL_SELECTOR) !== null;
}

function stageCoversViewport(section: HTMLElement): boolean {
  const box = section.getBoundingClientRect();
  return (
    box.top <= VIEWPORT_TOLERANCE_PX && box.bottom >= window.innerHeight - VIEWPORT_TOLERANCE_PX
  );
}

// Com a órbita na tela, a roda, o trackpad e o arrasto no celular avançam uma parada por gesto.
export function useStopStepping(
  sectionRef: RefObject<HTMLElement | null>,
  journeyRef: RefObject<JourneyState>,
  lastStop: number,
  scrollToStop: (stop: number) => void,
): void {
  useEffect(() => {
    const wheel = createWheelGesture();
    let touchStartY: number | null = null;

    function isSteppingActive(): boolean {
      const section = sectionRef.current;
      return Boolean(section && !journeyRef.current.travel && stageCoversViewport(section));
    }

    function handleWheel(event: WheelEvent) {
      // Ctrl + roda é zoom da página.
      if (event.ctrlKey || startsInOwnScroll(event) || !isSteppingActive()) return;
      const decision = decideWheel(
        wheel,
        event.deltaY,
        journeyRef.current.progressTarget,
        lastStop,
        performance.now(),
      );
      if (decision.kind === 'native') return;
      event.preventDefault();
      if (decision.kind === 'step') scrollToStop(decision.to);
    }

    function handleTouchStart(event: TouchEvent) {
      touchStartY =
        !startsInOwnScroll(event) && isSteppingActive()
          ? (event.touches[0]?.clientY ?? null)
          : null;
    }

    function handleTouchMove(event: TouchEvent) {
      if (touchStartY === null) return;
      const deltaY = touchStartY - (event.touches[0]?.clientY ?? touchStartY);
      // Arrastando para fora pela ponta da órbita, o celular rola a página normalmente.
      if (
        deltaY !== 0 &&
        stepTarget(journeyRef.current.progressTarget, deltaY, lastStop) === null
      ) {
        touchStartY = null;
        return;
      }
      event.preventDefault();
    }

    function handleTouchEnd(event: TouchEvent) {
      if (touchStartY === null) return;
      const deltaY = touchStartY - (event.changedTouches[0]?.clientY ?? touchStartY);
      touchStartY = null;
      const now = performance.now();
      if (Math.abs(deltaY) < SWIPE_MIN_PX || now < wheel.lockedUntil) return;
      const target = stepTarget(journeyRef.current.progressTarget, deltaY, lastStop);
      if (target === null) return;
      wheel.lockedUntil = now + STEP_SETTLE_MS;
      scrollToStop(target);
    }

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [sectionRef, journeyRef, lastStop, scrollToStop]);
}
