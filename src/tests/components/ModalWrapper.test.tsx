import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalWrapper } from '$components/ModalWrapper';
import { DismissableLayerProvider } from '$providers/DismissableLayerProvider';
import { ModalStateProvider } from '$providers/ModalStateProvider';

const globalWithActEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};
globalWithActEnvironment.IS_REACT_ACT_ENVIRONMENT = true;

const ModalHandoff = () => {
  const [activeModal, setActiveModal] = useState<'first' | 'second'>('first');

  return (
    <>
      <button type="button" onClick={() => setActiveModal('second')}>
        Open second modal
      </button>
      <ModalWrapper isOpen={activeModal === 'first'} title="first modal" onClose={() => {}}>
        first
      </ModalWrapper>
      <ModalWrapper isOpen={activeModal === 'second'} title="second modal" onClose={() => {}}>
        second
      </ModalWrapper>
    </>
  );
};

const ClosableModal = ({ unmountOnClose }: { unmountOnClose: boolean }) => {
  const [isOpen, setIsOpen] = useState(true);
  const close = () => setIsOpen(false);

  if (unmountOnClose && !isOpen) return null;

  return (
    <>
      <button type="button" onClick={close}>
        Close modal
      </button>
      <ModalWrapper isOpen={isOpen} title="closable modal" onClose={close}>
        closable
      </ModalWrapper>
    </>
  );
};

const findGhost = () => document.querySelector('[data-modal-backdrop-ghost]');

describe('ModalWrapper', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  const render = (children: Parameters<typeof root.render>[0]) => {
    act(() => {
      root.render(
        <DismissableLayerProvider>
          <ModalStateProvider>{children}</ModalStateProvider>
        </DismissableLayerProvider>,
      );
    });
  };

  const closeModal = async () => {
    act(() => {
      container.querySelector('button')?.click();
    });
    // the leftover dim is handed over once the closing commit is done
    await act(async () => {});
  };

  it('keeps the backdrop opaque when handing off to another modal', async () => {
    render(<ModalHandoff />);

    const initialBackdrop = document.querySelector('.modal-backdrop-layer');
    expect(initialBackdrop).not.toBeNull();
    expect(initialBackdrop?.classList.contains('motion-safe:animate-fade-in')).toBe(true);

    await closeModal();

    const backdrop = document.querySelector('.modal-backdrop-layer');
    expect(backdrop).not.toBeNull();
    expect(backdrop?.classList.contains('motion-safe:animate-fade-in')).toBe(false);
    expect(backdrop?.classList.contains('motion-safe:animate-fade-in-from-dimmed')).toBe(true);
    // the modal taking over already owns the dim
    expect(findGhost()).toBeNull();
  });

  it('fades the dim out when the modal closes', async () => {
    render(<ClosableModal unmountOnClose={false} />);

    await closeModal();

    expect(document.querySelector('.modal-backdrop-layer')).toBeNull();
    const ghost = findGhost();
    expect(ghost).not.toBeNull();
    expect(ghost?.classList.contains('bg-black/50')).toBe(true);
    expect(ghost?.classList.contains('z-60')).toBe(true);
    expect(ghost?.classList.contains('motion-safe:animate-fade-out')).toBe(true);
  });

  it('fades the dim out when the modal unmounts', async () => {
    render(<ClosableModal unmountOnClose />);

    await closeModal();

    expect(findGhost()).not.toBeNull();
  });

  it('drops the leftover dim once its fade is done', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    render(<ClosableModal unmountOnClose={false} />);

    await closeModal();
    expect(findGhost()).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(findGhost()).toBeNull();
  });
});
