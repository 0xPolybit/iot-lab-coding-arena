import { SignalHigh, SignalLow, SignalMedium } from "lucide-react";
import type { Difficulty } from "../../types/models";
import { Badge } from "./Badge";

const difficultyIcon = {
  easy: SignalLow,
  medium: SignalMedium,
  hard: SignalHigh,
} as const;

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const Icon = difficultyIcon[difficulty];
  return (
    <Badge>
      <Icon size={11} aria-hidden="true" />
      {difficulty}
    </Badge>
  );
}
