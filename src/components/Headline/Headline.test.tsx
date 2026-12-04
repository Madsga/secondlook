import { render, screen } from '@testing-library/react';
import { Headline } from './Headline';

it('renders the right heading level and size', () => {
  render(
    <>
      <Headline size="display">Everything</Headline>
      <Headline level={2} size="lg">
        Detail
      </Headline>
    </>,
  );
  expect(screen.getByRole('heading', { level: 1, name: 'Everything' })).toHaveClass('display');
  expect(screen.getByRole('heading', { level: 2, name: 'Detail' })).toHaveClass('lg');
});
