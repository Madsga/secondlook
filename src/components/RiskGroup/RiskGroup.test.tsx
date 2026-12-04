import { render, screen } from '@testing-library/react';
import { RiskGroup } from './RiskGroup';

it('labels the group with risk, count and amount as an h2', () => {
  render(
    <RiskGroup risk="high" count={4} amount={9340}>
      <ul />
    </RiskGroup>,
  );
  expect(
    screen.getByRole('heading', { level: 2, name: 'High risk · 4 decisions · €9,340' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('region', { name: 'High risk · 4 decisions · €9,340' }),
  ).toBeInTheDocument();
});
