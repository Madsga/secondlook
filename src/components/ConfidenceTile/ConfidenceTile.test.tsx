import { render, screen } from '@testing-library/react';
import { ConfidenceTile } from './ConfidenceTile';

it('shows the confidence in the risk colour, with a spoken label', () => {
  const { container } = render(<ConfidenceTile value={54} risk="high" />);
  expect(container.firstChild).toHaveClass('high');
  expect(screen.getByText(/54%/)).toHaveTextContent('Confidence 54%');
});
