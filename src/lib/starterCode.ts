import type { ProgrammingLanguage } from "../types/models";

/** Runnable stdin/stdout scaffolds shared by the admin editor and solver. */
export function starterCode(language: ProgrammingLanguage): string {
  switch (language) {
    case "rust":
      return `use std::io::{self, Read};

fn solve(tokens: &[&str]) {
    if tokens.is_empty() {
        return;
    }

    // TODO: Parse the input tokens and print the answer.
    let _ = tokens;
}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).expect("Failed to read stdin");
    let tokens: Vec<&str> = input.split_whitespace().collect();
    solve(&tokens);
}
`;
    case "cpp":
      return `#include <iostream>
#include <string>
#include <vector>
using namespace std;

void solve(const vector<string>& tokens) {
    if (tokens.empty()) return;

    // TODO: Parse the input tokens and print the answer.
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    vector<string> tokens;
    for (string token; cin >> token;) tokens.push_back(token);
    solve(tokens);
    return 0;
}
`;
    case "python":
      return `import sys


def solve(tokens):
    if not tokens:
        return

    # TODO: Parse the input tokens and print the answer.


if __name__ == "__main__":
    solve(sys.stdin.read().split())
`;
    case "java":
      return `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;

public class Main {
    private static void solve(String[] tokens) {
        if (tokens.length == 0) return;

        // TODO: Parse the input tokens and print the answer.
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder input = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            input.append(line).append('\\n');
        }

        String trimmed = input.toString().trim();
        String[] tokens = trimmed.isEmpty() ? new String[0] : trimmed.split("\\\\s+");
        solve(tokens);
    }
}
`;
    case "javascript":
      return `const fs = require("node:fs");

function solve(tokens) {
  if (tokens.length === 0) return;

  // TODO: Parse the input tokens and write the answer to stdout.
}

const input = fs.readFileSync(0, "utf8").trim();
const tokens = input.length === 0 ? [] : input.split(/\\s+/);
solve(tokens);
`;
  }
}
