import * as Separator from "@radix-ui/react-separator";

export function SectionDivider({ vertical = false }: { vertical?: boolean }) {
  return (
    <Separator.Root
      decorative
      orientation={vertical ? "vertical" : "horizontal"}
      className={
        vertical
          ? "separator-root h-full w-px shrink-0 bg-line"
          : "separator-root h-px w-full bg-line"
      }
    />
  );
}
