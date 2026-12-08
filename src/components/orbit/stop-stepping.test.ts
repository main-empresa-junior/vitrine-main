import { describe, expect, it } from 'vitest';

import {
  createWheelGesture,
  decideWheel,
  GESTURE_GAP_MS,
  STEP_SETTLE_MS,
  stepTarget,
} from './stop-stepping';

const LAST_STOP = 7;

describe('stepTarget', () => {
  it('moves one stop in the direction of the gesture', () => {
    expect(stepTarget(2, 300, LAST_STOP)).toBe(3);
    expect(stepTarget(2.4, -5, LAST_STOP)).toBe(1);
  });

  it('lets the page scroll past the ends of the orbit', () => {
    expect(stepTarget(0, -100, LAST_STOP)).toBeNull();
    expect(stepTarget(LAST_STOP, 100, LAST_STOP)).toBeNull();
    expect(stepTarget(3, 0, LAST_STOP)).toBeNull();
  });
});

describe('decideWheel', () => {
  it('moves a single stop for a strong flick with many events', () => {
    const gesture = createWheelGesture();
    const decisions = [0, 16, 32, 48, 64, 80].map((at) =>
      decideWheel(gesture, 400, 2, LAST_STOP, 1000 + at),
    );
    expect(decisions[0]).toEqual({ kind: 'step', to: 3 });
    expect(decisions.slice(1).every((decision) => decision.kind === 'ignore')).toBe(true);
  });

  it('starts a new step after a pause, once the previous one settled', () => {
    const gesture = createWheelGesture();
    decideWheel(gesture, 100, 2, LAST_STOP, 0);
    const next = STEP_SETTLE_MS + GESTURE_GAP_MS;
    expect(decideWheel(gesture, 100, 3, LAST_STOP, next)).toEqual({ kind: 'step', to: 4 });
  });

  it('waits for the smooth scroll even after a short pause', () => {
    const gesture = createWheelGesture();
    decideWheel(gesture, 100, 2, LAST_STOP, 0);
    expect(decideWheel(gesture, 100, 2.5, LAST_STOP, GESTURE_GAP_MS + 10).kind).toBe('ignore');
  });

  it('hands the scroll back to the page at the last stop', () => {
    const gesture = createWheelGesture();
    expect(decideWheel(gesture, 100, LAST_STOP, LAST_STOP, 0)).toEqual({ kind: 'native' });
  });
});
