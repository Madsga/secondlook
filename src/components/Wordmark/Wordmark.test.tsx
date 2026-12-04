import { render, screen } from '@testing-library/react';
import { Wordmark } from './Wordmark';

it('shows the eye mark and the lowercase wordmark', () => {
  const { container } = render(<Wordmark />);
  expect(screen.getByText('second look')).toBeInTheDocument();
  expect(container.querySelector('[data-icon="eye"]')).toBeInTheDocument();
});
