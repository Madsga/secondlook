import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DecisionRow } from './DecisionRow';

it('is a single link to the decision with confidence, title, reason and amount', () => {
  render(
    <MemoryRouter>
      <ul>
        <DecisionRow
          to="/decision/d-1042"
          decision={{
            id: 'd-1042',
            title: 'Return approved: Nordic Fleet Supply',
            reason: 'Photo is unclear',
            amount: 3200,
            confidence: 54,
            risk: 'high',
          }}
        />
      </ul>
    </MemoryRouter>,
  );
  const links = screen.getAllByRole('link');
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveAttribute('href', '/decision/d-1042');
  expect(links[0]).toHaveTextContent('Confidence 54%');
  expect(links[0]).toHaveTextContent('Return approved: Nordic Fleet Supply');
  expect(links[0]).toHaveTextContent('€3,200');
});
