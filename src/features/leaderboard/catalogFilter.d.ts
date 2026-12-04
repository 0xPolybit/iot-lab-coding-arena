import type { Attempt } from "../../types/models";
import type { BundledCompanyQuestionPack } from "../../data/companyQuestionPacks";

export function filterAttemptsToCatalog(
  attempts: Attempt[],
  packs: BundledCompanyQuestionPack[],
): Attempt[];
