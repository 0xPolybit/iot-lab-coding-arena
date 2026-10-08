import type { ProgrammingLanguage } from "../types/models";

export type JavaStarterTemplate = "scanner" | "fastIo";

export function javaStarterCode(template: JavaStarterTemplate = "scanner"): string {
  if (template === "fastIo") {
    return `import java.io.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);
        // TODO
        out.flush();
    }
}
`;
  }

  return `import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner sc = new Scanner(System.in);
        // TODO
        sc.close();
    }
}
`;
}

/** Small runnable entry-point templates shared by the admin editor and solver. */
export function starterCode(language: ProgrammingLanguage): string {
  switch (language) {
    case "rust":
      return `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    // TODO
}
`;
    case "cpp":
      return `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // TODO
    return 0;
}
`;
    case "python":
      return `import sys


def main():
    input = sys.stdin.readline
    # TODO


if __name__ == "__main__":
    main()
`;
    case "java":
      return javaStarterCode();
    case "javascript":
      return `const fs = require("node:fs");

function main() {
  const input = fs.readFileSync(0, "utf8");
  // TODO
}

main();
`;
  }
}
