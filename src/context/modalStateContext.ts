import { createContext, useContext } from 'react';

export interface ModalBackdropFadeConfig {
  /** the tier the closed layer lived at, so the leftover dim lands at the same depth */
  zIndex: string;
  backdropClassName?: string;
  /** opacity the dim had when the layer went away, so an interrupted fade-in continues from there */
  startOpacity?: string;
}

interface ModalStateContextValue {
  isAnyModalOpen: boolean;
  isContextMenuOpen: boolean;
  /** called when a backdrop layer opens, so a dim fading out of the way can stand down */
  registerBackdropLayer: () => void;
  /** keeps a layer's dim on screen for one fade after the layer closes */
  fadeOutBackdrop: (config: ModalBackdropFadeConfig) => void;
}

const inertModalState: ModalStateContextValue = {
  isAnyModalOpen: false,
  isContextMenuOpen: false,
  registerBackdropLayer: () => {},
  fadeOutBackdrop: () => {},
};

export const ModalStateContext = createContext<ModalStateContextValue | null>(null);

export const useModalState = () => useContext(ModalStateContext) ?? inertModalState;
