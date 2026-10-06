import type { ProgrammingLanguage } from "../../types/models";

export function starterCode(language: ProgrammingLanguage): string {
  switch (language) {
    case "rust":
      return "fn main() {\n    // Write your solution here\n}\n";
    case "cpp":
      return "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n";
    case "python":
      return 'def solve():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()\n';
  }
}
