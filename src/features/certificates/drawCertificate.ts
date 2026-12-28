import logoUrl from "../../assets/logo.png";
import type { Certificate } from "./certificates";

export const certificateWidth = 1600;
export const certificateHeight = 1130;

const ink = "#1b1b1b";
const muted = "#5c5c5c";
const inset = 48;
const cell = 10;
const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const font = (weight: number, size: number) => `${weight} ${size}px "Inter Variable", sans-serif`;

/** A dithered sun on the bottom edge, in the golden-hour gradient from the logo. */
function drawSun(context: CanvasRenderingContext2D) {
  const radius = 38;
  const centre = certificateWidth / 2;
  const base = certificateHeight - inset;
  for (let row = 0; row < radius; row += 1) {
    for (let column = -radius; column < radius; column += 1) {
      // Mirrored, so both halves match.
      const x = column < 0 ? -column - 1 : column;
      const distance = Math.hypot(x + 0.5, row + 0.5) / radius;
      if (1.35 * (1 - distance) <= (bayer[row % 4][x % 4] + 0.5) / 16) continue;
      const t = (column + radius) / (2 * radius);
      // #2460DA to #F6D365 along the longer hue arc, as --bench-accent does.
      context.fillStyle = `oklch(${0.53 + 0.35 * t} ${0.19 - 0.055 * t} ${(262 + 189 * t) % 360})`;
      context.fillRect(centre + column * cell, base - (row + 1) * cell, cell - 1, cell - 1);
    }
  }
}

export async function drawCertificate(canvas: HTMLCanvasElement, certificate: Certificate) {
  const logo = new Image();
  logo.src = logoUrl;
  const text = Object.values(certificate).join("");
  await Promise.all([
    logo.decode(),
    ...[400, 600].map((weight) => document.fonts.load(font(weight, 40), text)),
  ]);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The certificate could not be drawn.");

  context.fillStyle = "#fafafa";
  context.fillRect(0, 0, certificateWidth, certificateHeight);
  context.fillStyle = ink;
  drawSun(context);
  context.strokeStyle = "#cfcfcf";
  context.lineWidth = 2;
  context.strokeRect(inset, inset, certificateWidth - 2 * inset, certificateHeight - 2 * inset);

  const centre = certificateWidth / 2;
  const write = (value: string, y: number, weight: number, size: number, colour: string) => {
    context.font = font(weight, size);
    const maxWidth = certificateWidth - 2 * (inset + 80);
    const fitted = Math.min(size, (size * maxWidth) / context.measureText(value).width);
    context.font = font(weight, fitted);
    context.fillStyle = colour;
    context.fillText(value, centre, y);
  };
  context.textAlign = "center";
  context.drawImage(logo, centre - 44, 122, 88, 88);
  write("IoT Lab, KIIT", 258, 400, 28, muted);
  write(certificate.title, 372, 600, 40, ink);
  write(certificate.name, 486, 600, 88, ink);
  write(certificate.result, 568, 400, 34, ink);
  write(certificate.date, 624, 400, 28, muted);
}
