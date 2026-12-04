import { render, screen } from '@testing-library/react';
import { PhotoPlaceholder } from './PhotoPlaceholder';

describe('PhotoPlaceholder', () => {
  it('renders an accessible placeholder', () => {
    render(<PhotoPlaceholder status="unclear" alt="Photo of the returned item" />);
    expect(
      screen.getByRole('img', {
        name: /Photo of the returned item\. Photo placeholder · damage not visible/,
      }),
    ).toBeInTheDocument();
  });

  it('renders a real image when given one', () => {
    render(<PhotoPlaceholder src="/x.jpg" status="passed" alt="Returned pump" />);
    expect(screen.getByRole('img', { name: 'Returned pump' })).toHaveAttribute('src', '/x.jpg');
  });
});
