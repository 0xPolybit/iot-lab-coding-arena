import { readFile } from "node:fs/promises";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import "firebase/compat/app";
import "firebase/compat/firestore";

const projectId = "demo-iotlab-coding-arena";
const emulatorAddress = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080";

const separator = emulatorAddress.lastIndexOf(":");
const host = emulatorAddress.slice(0, separator);
const port = Number(emulatorAddress.slice(separator + 1));
if (!(
  ["127.0.0.1", "localhost"].includes(host) &&
  Number.isInteger(port) &&
  port > 0 &&
  port < 65536
)) {
  throw new Error("Refusing to seed a non-local or invalid Firestore emulator address.");
}

const environment = await initializeTestEnvironment({
  projectId,
  firestore: {
    host,
    port,
    rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
  },
});

const companyQuestionPacks = JSON.parse(
  await readFile(new URL("../src/data/companyQuestionPacks.json", import.meta.url), "utf8"),
);

const now = Date.now();
const createdAt = new Date(now - 14 * 24 * 60 * 60 * 1000);
const uidAdmin = "seed-admin";
const profiles = [
  ["seed-member-early", "Aarav Mehta", "member"],
  ["seed-member-late", "Riya Das", "member"],
  ["seed-guest-one", "Dev Sen", "guest"],
  [uidAdmin, "Lab Administrator", "admin"],
  ["seed-guest-unsolved", "Unsolved Student", "guest"],
  ["seed-guest-attempted", "Attempting Student", "guest"],
];

const addStarters = {
  python: "a, b = map(int, input().split())\nprint(a + b)\n",
  cpp: "#include <iostream>\nint main() { int a, b; std::cin >> a >> b; std::cout << a + b << std::endl; }\n",
  java: "import java.util.*;\npublic class Main { public static void main(String[] args) { Scanner in = new Scanner(System.in); System.out.println(in.nextInt() + in.nextInt()); } }\n",
  javascript:
    'const fs = require("fs");\nconst [a, b] = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
};

const questions = [
  {
    id: "two-number-sum",
    title: "Two Number Sum",
    slug: "two-number-sum",
    description: "Read two integers and print their sum.",
    inputFormat: "One line containing two space-separated integers a and b.",
    outputFormat: "Print a + b.",
    difficulty: "easy",
    topics: ["basics", "math"],
    constraints: ["-10^9 <= a, b <= 10^9"],
    examples: [
      { input: "7 5", expectedOutput: "12", explanation: "Add both values." },
      { input: "-4 9", expectedOutput: "5" },
    ],
    starterCode: addStarters,
    allowedLanguages: ["python", "cpp", "java", "javascript"],
    order: 1,
    points: 100,
    timeLimitMs: 1500,
    outputLimitBytes: 65536,
  },
  {
    id: "reverse-words",
    title: "Reverse Words",
    slug: "reverse-words",
    description: "Reverse the order of words on one input line.",
    inputFormat: "One line containing one or more words.",
    outputFormat: "Print the words in reverse order, separated by one space.",
    difficulty: "easy",
    topics: ["strings"],
    constraints: ["The line contains at most 1000 characters."],
    examples: [{ input: "kiit coding arena", expectedOutput: "arena coding kiit" }],
    starterCode: {
      python: 'words = input().split()\nprint(" ".join(reversed(words)))\n',
      cpp: '#include <algorithm>\n#include <iostream>\n#include <sstream>\n#include <vector>\nint main(){std::string s,w; std::getline(std::cin,s); std::istringstream in(s); std::vector<std::string> v; while(in>>w)v.push_back(w); std::reverse(v.begin(),v.end()); for(size_t i=0;i<v.size();++i)std::cout<<(i?" ":"")<<v[i];}\n',
      java: 'import java.io.*;\nimport java.util.*;\npublic class Main { public static void main(String[] args) throws Exception { String line = new BufferedReader(new InputStreamReader(System.in)).readLine(); List<String> words = new ArrayList<>(Arrays.asList(line.trim().split("\\\\s+"))); Collections.reverse(words); System.out.println(String.join(" ", words)); } }\n',
      javascript:
        'const fs = require("fs");\nconst words = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\nconsole.log(words.reverse().join(" "));\n',
    },
    allowedLanguages: ["python", "cpp", "java", "javascript"],
    order: 2,
    points: 150,
    timeLimitMs: 1500,
    outputLimitBytes: 65536,
  },
  {
    id: "even-or-odd",
    title: "Even or Odd",
    slug: "even-or-odd",
    description: "Classify an integer by its parity.",
    inputFormat: "One integer n.",
    outputFormat: "Print even or odd in lowercase.",
    difficulty: "easy",
    topics: ["math", "conditionals"],
    constraints: ["-10^9 <= n <= 10^9"],
    examples: [{ input: "42", expectedOutput: "even" }],
    starterCode: {
      python: 'n = int(input())\nprint("even" if n % 2 == 0 else "odd")\n',
      cpp: '#include <iostream>\nint main(){long long n;std::cin>>n;std::cout<<(n%2==0?"even":"odd");}\n',
      java: 'import java.util.*;\npublic class Main { public static void main(String[] args) { long n = new Scanner(System.in).nextLong(); System.out.println(n % 2 == 0 ? "even" : "odd"); } }\n',
      javascript:
        'const fs = require("fs");\nconst n = Number(fs.readFileSync(0, "utf8").trim());\nconsole.log(n % 2 === 0 ? "even" : "odd");\n',
    },
    allowedLanguages: ["python", "cpp", "java", "javascript"],
    order: 3,
    points: 150,
    timeLimitMs: 1500,
    outputLimitBytes: 65536,
  },
];

function toProfile([uid, displayName, role]) {
  return {
    uid,
    email: `${uid}@kiit.ac.in`,
    displayName,
    photoURL: null,
    role,
    createdAt,
    lastLoginAt: new Date(now - 60 * 60 * 1000),
  };
}

try {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    const batch = firestore.batch();
    const googleSheet = {
      title: "Google Interview Practice",
      company: "Google",
      companyLogoUrl: "https://www.google.com/favicon.ico",
      description: "A local emulator fixture for company interview practice.",
      status: "published",
      createdBy: uidAdmin,
      createdAt,
      updatedAt: new Date(now - 30 * 60 * 1000),
    };
    batch.set(firestore.doc("weeks/dev-sheet-google"), googleSheet);
    batch.set(firestore.doc("weeks/dev-sheet-microsoft"), {
      ...googleSheet,
      title: "Microsoft Interview Practice",
      company: "Microsoft",
      companyLogoUrl: null,
      status: "archived",
    });

    for (const pack of companyQuestionPacks) {
      const sheetPath = `weeks/${pack.id}`;
      batch.set(firestore.doc(sheetPath), {
        title: pack.title,
        company: pack.company,
        companyLogoUrl: pack.companyLogoUrl,
        description: pack.description,
        status: "published",
        createdBy: uidAdmin,
        createdAt,
        updatedAt: new Date(now - 30 * 60 * 1000),
      });

      for (const question of pack.questions) {
        const { id, judgeTests, ...fields } = question;
        const questionPath = `${sheetPath}/questions/${id}`;
        batch.set(firestore.doc(questionPath), {
          weekId: pack.id,
          ...fields,
          published: true,
          archived: false,
          createdBy: uidAdmin,
          createdAt,
          updatedAt: new Date(now - 30 * 60 * 1000),
        });
        judgeTests.forEach(({ id: testId, ...test }, index) => {
          batch.set(firestore.doc(`${questionPath}/judgeTests/${testId}`), {
            ...test,
            isHidden: true,
            order: index,
            timeLimitMs: question.timeLimitMs,
            createdBy: uidAdmin,
            createdAt,
            updatedAt: createdAt,
          });
        });
      }
    }

    for (const profile of profiles.map(toProfile)) {
      batch.set(firestore.doc(`users/${profile.uid}`), profile);
      batch.set(firestore.doc(`publicProfiles/${profile.uid}`), {
        uid: profile.uid,
        displayName: profile.displayName,
        photoURL: profile.photoURL,
        role: profile.role,
        updatedAt: profile.lastLoginAt,
      });
    }

    for (const question of questions) {
      const { id, ...fields } = question;
      const questionPath = `weeks/dev-sheet-google/questions/${id}`;
      batch.set(firestore.doc(questionPath), {
        weekId: "dev-sheet-google",
        ...fields,
        published: true,
        archived: false,
        createdBy: uidAdmin,
        createdAt,
        updatedAt: new Date(now - 30 * 60 * 1000),
      });
      const judgeInputs =
        id === "two-number-sum"
          ? [
              ["100 250", "350"],
              ["-20 -22", "-42"],
            ]
          : id === "reverse-words"
            ? [
                ["hello world", "world hello"],
                ["one two three", "three two one"],
              ]
            : [
                ["0", "even"],
                ["-7", "odd"],
              ];
      judgeInputs.forEach(([input, expectedOutput], index) => {
        batch.set(firestore.doc(`${questionPath}/judgeTests/judge-${index + 1}`), {
          input,
          expectedOutput,
          isHidden: true,
          order: index,
          timeLimitMs: 1500,
          createdBy: uidAdmin,
          createdAt,
          updatedAt: createdAt,
        });
      });
    }

    let submissionCount = 0;
    const attemptSpecs = [
      { uid: "seed-member-early", questionId: "two-number-sum", elapsed: 8, failures: 1 },
      { uid: "seed-member-early", questionId: "reverse-words", elapsed: 7, failures: 0 },
      { uid: "seed-member-late", questionId: "two-number-sum", elapsed: 14, failures: 0 },
      { uid: "seed-member-late", questionId: "reverse-words", elapsed: 1, failures: 1 },
      { uid: "seed-guest-one", questionId: "two-number-sum", elapsed: 10, failures: 1 },
      { uid: uidAdmin, questionId: "two-number-sum", elapsed: 4, failures: 0 },
      { uid: "seed-guest-unsolved", questionId: "two-number-sum", elapsed: null, failures: 1 },
      { uid: "seed-guest-attempted", questionId: "even-or-odd", elapsed: null, failures: 0 },
    ];

    for (const spec of attemptSpecs) {
      const { uid, questionId, elapsed, failures } = spec;
      const attemptId = `${uid}~dev-sheet-google~${questionId}`;
      const questionPoints = questions.find((question) => question.id === questionId)?.points ?? 0;
      const startedAt = new Date(now - 2 * 60 * 60 * 1000);
      const solvedAt = elapsed === null ? null : new Date(startedAt.getTime() + elapsed * 60_000);
      let lastSubmissionId = null;
      let score = 0;
      let scoreAt = null;

      for (let index = 0; index < failures; index++) {
        const submissionId = `seed-${uid}-${questionId}-wrong-${index + 1}`;
        const submittedAt = new Date(startedAt.getTime() + (index + 1) * 60_000);
        const failureScore = Math.floor(questionPoints / 2);
        batch.set(firestore.doc(`submissions/${submissionId}`), {
          id: submissionId,
          attemptId,
          uid,
          weekId: "dev-sheet-google",
          questionId,
          language: "python",
          status: "WRONG_ANSWER",
          runtimeMs: 3,
          failedTests: 1,
          passedTests: 1,
          totalTests: 2,
          score: failureScore,
          submittedAt,
        });
        if (failureScore > score) {
          score = failureScore;
          scoreAt = submittedAt;
        }
        submissionCount += 1;
        lastSubmissionId = submissionId;
      }

      if (solvedAt) {
        const submissionId = `seed-${uid}-${questionId}-accepted`;
        batch.set(firestore.doc(`submissions/${submissionId}`), {
          id: submissionId,
          attemptId,
          uid,
          weekId: "dev-sheet-google",
          questionId,
          language: "python",
          status: "ACCEPTED",
          runtimeMs: 2,
          failedTests: 0,
          passedTests: 2,
          totalTests: 2,
          score: questionPoints,
          submittedAt: solvedAt,
        });
        score = questionPoints;
        scoreAt = solvedAt;
        submissionCount += 1;
        lastSubmissionId = submissionId;
      }

      batch.set(firestore.doc(`attempts/${attemptId}`), {
        id: attemptId,
        uid,
        weekId: "dev-sheet-google",
        questionId,
        startedAt,
        solvedAt,
        failedSubmissions: failures,
        score,
        scoreAt,
        status: solvedAt ? "solved" : "in_progress",
        language: "python",
        lastHeartbeatAt: new Date(now - 30_000),
        lastSubmissionId,
      });
    }

    await batch.commit();
    console.log(
      `Seeded ${profiles.length} users, ${2 + companyQuestionPacks.length} company sheets, ${questions.length + companyQuestionPacks.reduce((total, pack) => total + pack.questions.length, 0)} questions, sample and judge tests, ${attemptSpecs.length} attempts, ${submissionCount} submissions, and ${new Set(attemptSpecs.map(({ uid }) => uid)).size} leaderboard participants into the local emulator.`,
    );
  });
} finally {
  await environment.cleanup();
}
