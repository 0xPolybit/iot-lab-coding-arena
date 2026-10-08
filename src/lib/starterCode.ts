import type { ProgrammingLanguage } from "../types/models";

export type JavaStarterTemplate = "scanner" | "fastIo";

export function javaStarterCode(template: JavaStarterTemplate = "scanner"): string {
  if (template === "fastIo") {
    return `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.io.IOException;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter output = new PrintWriter(System.out);

        // Read input and write the answer with output.println(...).
        output.flush();
    }
}
`;
  }

  return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        // Read input and print the answer with System.out.println(...).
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

    // Read input and print the answer.
}
`;
    case "cpp":
      return `#include <iostream>
using namespace std;

int main() {
    // Read input and print the answer.
    return 0;
}
`;
    case "python":
      return `import sys


def main():
    input_data = sys.stdin.read()
    # Read input_data and print the answer.


if __name__ == "__main__":
    main()
`;
    case "java":
      return javaStarterCode();
    case "javascript":
      return `const fs = require("node:fs");

function main() {
  const input = fs.readFileSync(0, "utf8");
  // Read input and write the answer to stdout.
}

main();
`;
  }
}
