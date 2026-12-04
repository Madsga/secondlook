import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExceptionRow } from './ExceptionRow';

it('names its switch after the row title and reports the change', async () => {
  const onToggle = vi.fn();
  render(
    <ul>
      <ExceptionRow
        decision={{
          id: 'd-1141',
          title: 'Return approved: Vik Sport',
          amount: 112,
          reason: '',
          exception: { kind: 'photo', text: 'Photo shows a different product category' },
        }}
        included={false}
        onToggle={onToggle}
      />
    </ul>,
  );
  const sw = screen.getByRole('switch', { name: 'Return approved: Vik Sport' });
  expect(sw).toHaveAccessibleDescription(/Photo shows a different product category · Held back/);
  await userEvent.click(sw);
  expect(onToggle).toHaveBeenCalledWith(true);
  expect(screen.getByText('€112')).toBeInTheDocument();
});
