import { render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

it('uses periwinkle for people and lime for the agent', () => {
  render(
    <>
      <Avatar type="person" initials="SL" />
      <Avatar type="agent" initials="AI" />
    </>,
  );
  expect(screen.getByText('SL')).toHaveClass('person');
  expect(screen.getByText('AI')).toHaveClass('agent');
  expect(screen.getByText('AI')).toHaveAttribute('aria-hidden', 'true');
});
