export const MAX_LOCAL_JUDGE_CASES = 50;
export const MAX_LOCAL_JUDGE_FIELD_BYTES = 1024 * 1024;
export const MAX_LOCAL_JUDGE_REQUEST_BYTES = 4 * 1024 * 1024;

export interface JudgeCaseData {
  input: string;
  expectedOutput: string;
}

export function validateLocalJudgeCases(testCases: readonly JudgeCaseData[]): string[] {
  const errors: string[] = [];
  if (testCases.length > MAX_LOCAL_JUDGE_CASES) {
    errors.push(
      `Local judging supports at most ${MAX_LOCAL_JUDGE_CASES} total test cases; reduce the sample and judge tests.`,
    );
  }

  const encoder = new TextEncoder();
  let totalBytes = 0;
  testCases.forEach((testCase, index) => {
    const inputBytes = encoder.encode(testCase.input).byteLength;
    const expectedBytes = encoder.encode(testCase.expectedOutput).byteLength;
    totalBytes += inputBytes + expectedBytes;

    if (inputBytes > MAX_LOCAL_JUDGE_FIELD_BYTES) {
      errors.push(`Test case ${index + 1} input exceeds the 1 MiB local-judge limit.`);
    }
    if (expectedBytes > MAX_LOCAL_JUDGE_FIELD_BYTES) {
      errors.push(`Test case ${index + 1} expected output exceeds the 1 MiB local-judge limit.`);
    }
  });

  if (totalBytes > MAX_LOCAL_JUDGE_REQUEST_BYTES) {
    errors.push("Combined test case data exceeds the 4 MiB local-judge limit.");
  }
  return errors;
}
