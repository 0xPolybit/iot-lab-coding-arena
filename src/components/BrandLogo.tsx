import logoUrl from "../assets/logo.png";

// The merged logo: the pixel prompt glyph on the golden-hour tile. The image carries its own
// gradient and rounded corners, so the element that sizes it must not add a background.
export function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      className={className ? `brand-logo ${className}` : "brand-logo"}
      src={logoUrl}
      alt=""
      draggable={false}
    />
  );
}
