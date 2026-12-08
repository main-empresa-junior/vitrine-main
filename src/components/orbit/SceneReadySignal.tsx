'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// No primeiro quadro as texturas dos planetas sobem para a placa de vídeo; no segundo, a cena já
// aparece inteira.
const FRAMES_UNTIL_READY = 2;

type SceneReadySignalProps = {
  onReady: () => void;
};

export function SceneReadySignal({ onReady }: SceneReadySignalProps) {
  const framesRef = useRef(0);
  useFrame(() => {
    if (framesRef.current > FRAMES_UNTIL_READY) return;
    framesRef.current += 1;
    if (framesRef.current === FRAMES_UNTIL_READY) onReady();
  });
  return null;
}
