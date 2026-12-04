import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useDismissableLayerState } from '$context/dismissableLayerContext';
import { type ModalBackdropFadeConfig, ModalStateContext } from '$context/modalStateContext';

interface BackdropGhost extends ModalBackdropFadeConfig {
  id: number;
}

const BACKDROP_FADE_OUT_MS = 200;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// this provider tracks modal state and manages hover state resets
export const ModalStateProvider = ({ children }: { children: ReactNode }) => {
  const { isAnyModalOpen, isContextMenuOpen } = useDismissableLayerState();
  const wasAnyModalOpenRef = useRef(false);
  const [backdropGhosts, setBackdropGhosts] = useState<BackdropGhost[]>([]);
  const backdropLayerGenerationRef = useRef(0);
  const nextBackdropGhostIdRef = useRef(0);

  useEffect(() => {
    if (isAnyModalOpen && !wasAnyModalOpenRef.current) {
      document.documentElement.setAttribute('data-modal-open', 'true');

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    } else if (!isAnyModalOpen && wasAnyModalOpenRef.current) {
      document.documentElement.removeAttribute('data-modal-open');
    }

    wasAnyModalOpenRef.current = isAnyModalOpen;
  }, [isAnyModalOpen]);

  useEffect(() => {
    return () => {
      document.documentElement.removeAttribute('data-modal-open');
    };
  }, []);

  const registerBackdropLayer = useCallback(() => {
    backdropLayerGenerationRef.current += 1;
  }, []);

  // a modal's backdrop lives inside the modal's own tree, so it would vanish in the same
  // frame as the modal: keep its dim on screen for one fade instead
  const fadeOutBackdrop = useCallback((config: ModalBackdropFadeConfig) => {
    if (prefersReducedMotion()) return;

    // a modal opening in the same commit takes the dim over (it animates in from the
    // dimmed state instead), so a ghost there would only stack two fades on top of each other
    const generationAtRequest = backdropLayerGenerationRef.current;
    queueMicrotask(() => {
      if (backdropLayerGenerationRef.current !== generationAtRequest) return;

      const id = nextBackdropGhostIdRef.current++;
      setBackdropGhosts((current) => [...current, { ...config, id }]);
      window.setTimeout(() => {
        setBackdropGhosts((current) => current.filter((ghost) => ghost.id !== id));
      }, BACKDROP_FADE_OUT_MS);
    });
  }, []);

  const value = useMemo(
    () => ({ isAnyModalOpen, isContextMenuOpen, registerBackdropLayer, fadeOutBackdrop }),
    [isAnyModalOpen, isContextMenuOpen, registerBackdropLayer, fadeOutBackdrop],
  );

  return (
    <ModalStateContext.Provider value={value}>
      {children}
      {createPortal(
        backdropGhosts.map((ghost) => (
          <div
            key={ghost.id}
            data-modal-backdrop-ghost
            className={`pointer-events-none fixed inset-0 motion-safe:animate-fade-out ${ghost.zIndex} ${ghost.backdropClassName ?? 'bg-black/50'}`}
            style={{ '--fade-out-start-opacity': ghost.startOpacity } as CSSProperties}
          />
        )),
        document.body,
      )}
    </ModalStateContext.Provider>
  );
};
