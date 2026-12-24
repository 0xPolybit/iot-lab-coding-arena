// 4×4 Bayer matrix: ordered dithering between two greys, so the avatar stays monochrome.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CELLS = 10;

/** A stable dithered disc for people without a profile photo. The same name always looks the same. */
export function DitherAvatar({ name, className }: { name: string; className?: string }) {
  let seed = 0;
  for (const char of name) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  const angle = ((seed % 360) * Math.PI) / 180;
  const dots = [];
  for (let y = 0; y < CELLS; y += 1) {
    for (let x = 0; x < CELLS; x += 1) {
      const level = 0.5 + ((x - 4.5) * Math.cos(angle) + (y - 4.5) * Math.sin(angle)) / CELLS;
      if (level * 16 > BAYER[(y % 4) * 4 + (x % 4)]) {
        dots.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
      }
    }
  }
  return (
    <svg
      className={`dither-avatar${className ? ` ${className}` : ""}`}
      viewBox={`0 0 ${CELLS} ${CELLS}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {dots}
    </svg>
  );
}
