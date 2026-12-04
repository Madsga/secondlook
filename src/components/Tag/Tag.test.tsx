import { render, screen } from '@testing-library/react';
import { Tag } from './Tag';

it('renders an outlined chip by default', () => {
  render(<Tag>Rule R-04</Tag>);
  expect(screen.getByText('Rule R-04')).toHaveClass('outlined');
});
