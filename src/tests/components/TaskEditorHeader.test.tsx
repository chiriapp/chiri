import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskEditorHeader } from '$components/taskEditor/TaskEditorHeader';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe('TaskEditorHeader', () => {
  let container: HTMLDivElement;
  let root: Root;

  const renderHeader = async (props: Partial<Parameters<typeof TaskEditorHeader>[0]> = {}) => {
    await act(async () => {
      root.render(
        <TaskEditorHeader onExport={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()} {...props} />,
      );
    });
  };

  const clickButton = async (label: string) => {
    const button = container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
    if (!button) throw new Error(`missing ${label} button`);
    await act(async () => button.click());
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('exports the task from the header', async () => {
    const onExport = vi.fn();
    await renderHeader({ onExport });

    await clickButton('Export task');

    expect(onExport).toHaveBeenCalledOnce();
  });

  it('keeps export available for a recently deleted task', async () => {
    const onExport = vi.fn();
    await renderHeader({ onExport, isDeleted: true });

    await clickButton('Export task');

    expect(onExport).toHaveBeenCalledOnce();
  });
});
