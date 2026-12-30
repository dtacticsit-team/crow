import { useEffect, useState, type RefObject } from 'react';

export function useFullscreen(ref: RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const supported = Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);

  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement === ref.current);
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [ref]);

  const toggle = async () => {
    if (!ref.current || pending) return;
    setPending(true);
    setNotice('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await ref.current.requestFullscreen();
    } catch {
      setNotice('Fullscreen is unavailable here. The game still fills your browser window.');
    } finally {
      setPending(false);
    }
  };

  return { active, pending, notice, supported, toggle };
}