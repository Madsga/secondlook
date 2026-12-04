export type PixelIconName = 'eye' | 'check' | 'bang' | 'arrow';

/** Grids drawn with '#' for a filled cell; rows separated by '/'. */
export const PIXEL_GRIDS: Record<PixelIconName, string> = {
  eye: '.#####./#.....#/#..##.#/#..##.#/#.....#/.#####.',
  check: '......#/.....##/#...##./##.##../.###.../..#....',
  bang: '..#../..#../..#../..#../...../..#..',
  arrow: '..#../...#./#####/...#./..#..',
};

export interface PixelIconProps {
  name: PixelIconName;
  /** Cell size in px: 3 inline, 4 in the top bar, 5 large */
  size?: 3 | 4 | 5;
  /** When set, the icon is announced as an image with this name; otherwise it is decorative. */
  title?: string;
  /** Mirror horizontally, e.g. a back arrow */
  flip?: boolean;
  className?: string;
}

export function PixelIcon({ name, size = 3, title, flip = false, className }: PixelIconProps) {
  const rows = PIXEL_GRIDS[name].split('/');
  const w = (rows[0]?.length ?? 0) * size;
  const h = rows.length * size;
  const cells: Array<{ x: number; y: number }> = [];
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '#') cells.push({ x: x * size, y: y * size });
    }),
  );
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const };
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      focusable="false"
      className={className}
      style={{ flex: 'none', transform: flip ? 'scaleX(-1)' : undefined, display: 'block' }}
      data-icon={name}
      {...a11y}
    >
      {title ? <title>{title}</title> : null}
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={size} height={size} />
      ))}
    </svg>
  );
}
