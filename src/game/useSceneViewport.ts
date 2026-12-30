import { useLayoutEffect, useState, type RefObject } from 'react';
import type { SceneViewport } from './types';

export function useSceneViewport(
  appRef: RefObject<HTMLDivElement | null>,
  hudRef: RefObject<HTMLElement | null>,
) {
  const [viewport, setViewport] = useState<SceneViewport>(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    topInset: 120,
    bottomInset: 16,
    leftInset: 0,
    rightInset: 0,
  }));

  useLayoutEffect(() => {
    const app = appRef.current;
    const hud = hudRef.current;
    if (!app || !hud) return;

    const measure = () => {
      const rect = app.getBoundingClientRect();
      const styles = getComputedStyle(app);
      if (!rect.width || !rect.height) return;
      const next: SceneViewport = {
        width: rect.width,
        height: rect.height,
        topInset: hud.getBoundingClientRect().bottom - rect.top + 10,
        bottomInset: (parseFloat(styles.paddingBottom) || 0) + 16,
        leftInset: parseFloat(styles.paddingLeft) || 0,
        rightInset: parseFloat(styles.paddingRight) || 0,
      };
      setViewport((previous) =>
        (Object.keys(next) as Array<keyof SceneViewport>).every(
          (key) => Math.abs(previous[key] - next[key]) < 0.5,
        ) ? previous : next,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(app);
    observer.observe(hud);
    window.visualViewport?.addEventListener('resize', measure);
    document.addEventListener('fullscreenchange', measure);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener('resize', measure);
      document.removeEventListener('fullscreenchange', measure);
    };
  }, [appRef, hudRef]);

  return viewport;
}