import { render, screen } from '@testing-library/react';
import { CheckRow } from './CheckRow';

describe('CheckRow', () => {
  it.each([
    ['passed', 'Passed', 'check'],
    ['unclear', 'Unclear', 'bang'],
  ] as const)('shows a %s check with a word and a symbol', (status, label, icon) => {
    const { container } = render(
      <ul>
        <CheckRow check={{ name: 'Photo shows the claimed damage', status, label }} />
      </ul>,
    );
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector(`[data-icon="${icon}"]`)).toBeInTheDocument();
    expect(container.querySelector('li')).toHaveClass(status);
  });

  it('states the status in words when the pill has a custom label', () => {
    render(
      <ul>
        <CheckRow
          check={{ name: 'Customer return history', status: 'warning', label: '1 earlier return' }}
        />
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('Warning: 1 earlier return');
  });
});
