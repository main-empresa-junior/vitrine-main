// Um gesto de rolagem (um giro da roda, um deslize do trackpad com a inércia, um arrasto no
// celular) avança uma parada só. Fora das pontas da órbita, a rolagem normal da página continua.

// Pausa entre eventos de roda que encerra um gesto; a inércia do trackpad manda eventos seguidos.
export const GESTURE_GAP_MS = 220;
// Tempo da rolagem suave até a próxima parada, durante o qual novos gestos esperam.
export const STEP_SETTLE_MS = 700;
// Arrasto mínimo no celular para contar como gesto, e não como toque.
export const SWIPE_MIN_PX = 40;

// A próxima parada na direção do gesto, ou null quando o gesto sai da órbita pela ponta.
export function stepTarget(progress: number, direction: number, lastStop: number): number | null {
  if (direction === 0) return null;
  const current = Math.min(lastStop, Math.max(0, Math.round(progress)));
  const target = current + Math.sign(direction);
  return target < 0 || target > lastStop ? null : target;
}

export type WheelGesture = {
  lastEventAt: number;
  // O gesto atual já moveu uma parada: o resto dele é ignorado.
  isConsumed: boolean;
  lockedUntil: number;
};

export function createWheelGesture(): WheelGesture {
  return { lastEventAt: -Infinity, isConsumed: false, lockedUntil: -Infinity };
}

export type WheelDecision = { kind: 'native' } | { kind: 'ignore' } | { kind: 'step'; to: number };

// Decide o que fazer com um evento de roda: deixar a página rolar, engolir ou avançar uma parada.
export function decideWheel(
  gesture: WheelGesture,
  deltaY: number,
  progress: number,
  lastStop: number,
  now: number,
): WheelDecision {
  const isNewGesture = now - gesture.lastEventAt >= GESTURE_GAP_MS;
  gesture.lastEventAt = now;
  if (isNewGesture) gesture.isConsumed = false;
  if (gesture.isConsumed || now < gesture.lockedUntil) return { kind: 'ignore' };

  const target = stepTarget(progress, deltaY, lastStop);
  if (target === null) return deltaY === 0 ? { kind: 'ignore' } : { kind: 'native' };
  gesture.isConsumed = true;
  gesture.lockedUntil = now + STEP_SETTLE_MS;
  return { kind: 'step', to: target };
}
