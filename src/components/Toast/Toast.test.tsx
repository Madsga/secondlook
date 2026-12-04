import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TOAST_MS, ToastProvider, useToast } from './Toast';

function Trigger({ onUndo }: { onUndo: () => void }) {
  const show = useToast();
  return (
    <button
      onClick={() =>
        show({ message: 'Marked as reviewed.', action: { label: 'Undo', onAction: onUndo } })
      }
    >
      go
    </button>
  );
}

describe('Toast', () => {
  it('announces in a status region and runs its action', async () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <Trigger onUndo={onUndo} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('go'));
    expect(screen.getByRole('status')).toHaveTextContent('Marked as reviewed.');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('dismisses itself after 6 seconds', async () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger onUndo={() => {}} />
      </ToastProvider>,
    );
    act(() => screen.getByText('go').click());
    expect(screen.getByRole('status')).toHaveTextContent('Marked as reviewed.');
    act(() => vi.advanceTimersByTime(TOAST_MS + 10));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    vi.useRealTimers();
  });
});
