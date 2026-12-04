import { render, screen } from '@testing-library/react';
import { StatTile } from './StatTile';

it('shows label, value and sub-label in its tone', () => {
  const { container } = render(<StatTile label="Confidence" value="54%" sub="Low" tone="orange" />);
  expect(screen.getByText('Confidence')).toBeInTheDocument();
  expect(screen.getByText('54%')).toBeInTheDocument();
  expect(screen.getByText('Low')).toBeInTheDocument();
  expect(container.firstChild).toHaveClass('orange');
});
