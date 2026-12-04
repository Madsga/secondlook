import { render, screen } from '@testing-library/react';
import { PixelIcon } from './PixelIcon';

describe('PixelIcon', () => {
  it('is decorative by default', () => {
    const { container } = render(<PixelIcon name="arrow" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelectorAll('rect')).toHaveLength(9);
    expect(svg).toHaveAttribute('width', '15');
  });

  it('is an image with a name when titled', () => {
    render(<PixelIcon name="check" size={4} title="Passed" />);
    const img = screen.getByRole('img', { name: 'Passed' });
    expect(img).toHaveAttribute('width', '28');
    expect(img).toHaveAttribute('height', '24');
  });
});
