import type { Difficulty } from "../../types/models";

export function DifficultyDots({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={`difficulty-dots difficulty-${difficulty}`}
      role="img"
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span className="difficulty-dot" aria-hidden="true" />
      <span className="difficulty-dot" aria-hidden="true" />
      <span className="difficulty-dot" aria-hidden="true" />
    </span>
  );
}
