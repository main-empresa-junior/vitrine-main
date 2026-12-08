'use client';

import { useCallback, useEffect, useState } from 'react';

// Se a cena demorar demais (aparelho fraco, aba em segundo plano), a página aparece mesmo assim.
const MAX_SCENE_WAIT_MS = 10_000;

export function useSceneReady(): [isReady: boolean, markReady: () => void] {
  const [isReady, setIsReady] = useState(false);
  const markReady = useCallback(() => setIsReady(true), []);

  useEffect(() => {
    const timer = setTimeout(markReady, MAX_SCENE_WAIT_MS);
    return () => clearTimeout(timer);
  }, [markReady]);

  return [isReady, markReady];
}
