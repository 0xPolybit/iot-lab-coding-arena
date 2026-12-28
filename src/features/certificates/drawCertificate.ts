import logoUrl from "../../assets/logo.png";
import type { Certificate } from "./certificates";

const width = 1600;
const height = 1130;
/** Two pixels per unit, so the image stays sharp when printed on A4. */
const scale = 2;
export const certificateWidth = width * scale;
export const certificateHeight = height * scale;

const ink = "#1a1a1a";
const muted = "#5c5c5c";
const margin = 80;
const columns = 8;
const rows = 3;
const tile = width / columns;
const pixel = tile / 10;

/** Pixel motifs. `x` and `y` count outwards from the centre, so each one is symmetrical. */
const motifs: ((x: number, y: number) => boolean)[] = [
  (x, y) => x + y < 4,
  (x, y) => (x + y) % 2 === 0,
  (x, y) => x === 0 || y === 0 || x === y,
  (x, y) => x + y === 4 || x + y === 1 || x + y === 0,
  (x, y) => x > 1 !== y > 1,
  (x, y) => Math.max(x, y) % 2 === 1,
  (x, y) => x >= y,
  (x, y) => x + y > 1 && x + y < 5,
];

/** Pixel tiles in the logo's colours and ink. Each sheet and event has its own arrangement. */
function drawTiles(context: CanvasRenderingContext2D, seedText: string) {
  let seed = 0;
  for (const char of seedText) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  const step = 1 + 2 * ((seed >> 3) % 4);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const t = (column + row) / (columns + rows - 2);
      // #2460DA to #F6D365 along the longer hue arc, as --bench-accent does.
      const colour = `oklch(${0.53 + 0.35 * t} ${0.19 - 0.055 * t} ${(262 + 189 * t) % 360})`;
      const isInk = (column + row) % 2 === 1;
      context.fillStyle = "#ec6da0"; // Kept by engines that cannot parse oklch().
      context.fillStyle = isInk ? ink : colour;
      context.fillRect(column * tile, row * tile, tile, tile);

      context.fillStyle = "#ec6da0";
      context.fillStyle = isInk ? colour : ink;
      const mirrored = Math.min(column, columns - 1 - column);
      const motif = motifs[(seed + mirrored * step + row * 3) % motifs.length];
      for (let y = -4; y < 4; y += 1) {
        for (let x = -4; x < 4; x += 1) {
          if (!motif(x < 0 ? -x - 1 : x, y < 0 ? -y - 1 : y)) continue;
          context.fillRect(
            (column + 0.5) * tile + x * pixel,
            (row + 0.5) * tile + y * pixel,
            pixel,
            pixel,
          );
        }
      }
    }
  }
}

export async function drawCertificate(canvas: HTMLCanvasElement, certificate: Certificate) {
  const logo = new Image();
  logo.src = logoUrl;
  const font = (weight: number, size: number) => `${weight} ${size}px "Inter Variable", sans-serif`;
  const text = Object.values(certificate).join("");
  await Promise.all([
    logo.decode(),
    ...[400, 550].map((weight) => document.fonts.load(font(weight, 40), text)),
  ]);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The certificate could not be drawn.");

  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.fillStyle = "#fafafa";
  context.fillRect(0, 0, width, height);
  drawTiles(context, certificate.fileName);

  const write = (
    value: string,
    x: number,
    y: number,
    weight: number,
    size: number,
    colour: string,
  ) => {
    // Large type needs tighter tracking.
    context.letterSpacing = size > 60 ? "-0.03em" : "-0.01em";
    context.font = font(weight, size);
    const fitted = Math.min(size, (size * (width - 2 * margin)) / context.measureText(value).width);
    context.font = font(weight, fitted);
    context.fillStyle = colour;
    context.fillText(value, x, y);
  };
  context.textAlign = "left";
  write(certificate.title, margin, 706, 550, 34, ink);
  write(certificate.name, margin - 5, 830, 550, 112, ink);
  write(certificate.result, margin, 898, 400, 34, ink);
  context.drawImage(logo, margin, 1006, 44, 44);
  write("IoT Lab, KIIT", margin + 60, 1038, 400, 28, ink);
  context.textAlign = "right";
  write(certificate.date, width - margin, 1038, 400, 28, muted);
}
