// Shown above the problem list. Kept out of the generated catalog so that editing a link does not
// change the catalog version or need a Firestore Rules deployment. Every hiring URL must also be
// allowed in src-tauri/capabilities/default.json; companyLinks.test.js checks both.

const roadmapTitles = {
  "ai-agents": "AI agents",
  "ai-data-scientist": "AI and data scientist",
  "ai-engineer": "AI engineer",
  "ai-red-teaming": "AI red teaming",
  android: "Android",
  "api-design": "API design",
  "aspnet-core": "ASP.NET Core",
  aws: "AWS",
  backend: "Backend",
  "bi-analyst": "BI analyst",
  "cloud-computing": "Cloud computing",
  "computer-science": "Computer science",
  cpp: "C++",
  "cyber-security": "Cyber security",
  "data-analyst": "Data analyst",
  "data-engineer": "Data engineer",
  "datastructures-and-algorithms": "Data structures and algorithms",
  frontend: "Frontend",
  "full-stack": "Full stack",
  "game-developer": "Game developer",
  golang: "Go",
  "inference-engineering": "Inference engineering",
  ios: "iOS",
  java: "Java",
  "machine-learning": "Machine learning",
  "network-engineer": "Network engineer",
  "prompt-engineering": "Prompt engineering",
  python: "Python",
  react: "React",
  "ruby-on-rails": "Ruby on Rails",
  "server-side-game-developer": "Server-side game developer",
  "spring-boot": "Spring Boot",
  sql: "SQL",
  "swift-ui": "Swift and SwiftUI",
  "system-design": "System design",
};

const interviewHandbook = [
  "Tech interview handbook",
  "https://www.techinterviewhandbook.org/software-engineering-interview-guide/",
];

/** Company sheet ID → roadmap.sh slugs, then [title, URL] pairs about getting hired. */
const linksBySheet = {
  "company-activision": [
    ["game-developer", "server-side-game-developer", "cpp"],
    ["Early careers", "https://careers.activisionblizzard.com/early-careers"],
  ],
  "company-adobe": [
    ["frontend", "cpp", "ai-engineer"],
    ["How Adobe hires", "https://careers.adobe.com/us/en/hiring-process"],
    ["University hiring", "https://careers.adobe.com/us/en/university"],
  ],
  "company-airbnb": [
    ["full-stack", "react", "system-design"],
    ["Airbnb careers", "https://careers.airbnb.com/"],
    interviewHandbook,
  ],
  "company-amazon": [
    ["aws", "system-design", "java"],
    ["How Amazon hires", "https://www.amazon.jobs/content/en/how-we-hire"],
    ["Interview topics", "https://www.amazon.jobs/en/software-development-topics"],
  ],
  "company-anthropic": [
    ["ai-engineer", "ai-red-teaming", "prompt-engineering"],
    ["Anthropic careers", "https://www.anthropic.com/careers"],
    ["Using AI when applying", "https://www.anthropic.com/candidate-ai-guidance"],
  ],
  "company-apple": [
    ["ios", "swift-ui", "cpp"],
    ["Student jobs", "https://www.apple.com/careers/in/work-at-apple/students.html"],
    interviewHandbook,
  ],
  "company-bloomberg": [
    ["cpp", "data-engineer", "system-design"],
    ["How Bloomberg hires", "https://www.bloomberg.com/company/careers/how-we-hire/"],
  ],
  "company-bny": [
    ["java", "data-engineer", "cyber-security"],
    ["Early careers", "https://www.bny.com/corporate/global/en/about-us/careers/students.html"],
    [
      "Applying and interviewing",
      "https://www.bny.com/corporate/global/en/about-us/careers/applying-interviewing.html",
    ],
  ],
  "company-cisco": [
    ["network-engineer", "cyber-security"],
    ["How Cisco hires", "https://careers.cisco.com/global/en/how-we-hire"],
  ],
  "company-citadel": [
    ["cpp", "python", "ai-data-scientist"],
    [
      "Campus interview process",
      "https://www.citadel.com/careers/career-perspectives/our-engineering-interview-process/",
    ],
    [
      "Engineering FAQs",
      "https://www.citadel.com/careers/career-perspectives/faqs-engineering-at-citadel/",
    ],
  ],
  "company-deloitte": [
    ["data-analyst", "cloud-computing", "cyber-security"],
    ["Entry-level careers", "https://www.deloitte.com/ui/en/careers/join-deloitte/students.html"],
    [
      "Interview tips",
      "https://www.deloitte.com/ui/en/careers/join-deloitte/recruiting-tips/careers-interview-tips.html",
    ],
  ],
  "company-electronic-arts": [
    ["game-developer", "server-side-game-developer", "cpp"],
    ["Early careers", "https://www.ea.com/careers/early-careers"],
  ],
  "company-ey": [
    ["data-analyst", "cyber-security", "ai-engineer"],
    ["How to join EY", "https://www.ey.com/en_gl/careers/how-to-join-us"],
  ],
  "company-flipkart": [
    ["backend", "java", "system-design"],
    ["Flipkart careers", "https://www.flipkartcareers.com/"],
    interviewHandbook,
  ],
  "company-goldman-sachs": [
    ["java", "data-engineer", "system-design"],
    [
      "Programs and internships",
      "https://www.goldmansachs.com/careers/students/programs-and-internships",
    ],
    ["Engineering careers", "https://www.goldmansachs.com/careers/our-firm/engineering"],
  ],
  "company-google": [
    ["computer-science", "datastructures-and-algorithms", "system-design"],
    ["How Google hires", "https://www.google.com/about/careers/applications/how-we-hire"],
    ["Interview tips", "https://www.google.com/about/careers/applications/interview-tips"],
  ],
  "company-intuit": [
    ["full-stack", "java", "ai-engineer"],
    ["How Intuit hires", "https://www.intuit.com/careers/hiring-process/"],
  ],
  "company-jane-street": [
    ["computer-science", "datastructures-and-algorithms", "python"],
    ["Interviewing", "https://www.janestreet.com/join-jane-street/interviewing/"],
    [
      "What an interview is like",
      "https://blog.janestreet.com/what-a-jane-street-dev-interview-is-like/",
    ],
  ],
  "company-kpmg": [
    ["bi-analyst", "data-analyst", "cyber-security"],
    ["KPMG India careers", "https://kpmg.com/in/en/careers.html"],
  ],
  "company-meta": [
    ["react", "full-stack", "machine-learning"],
    ["How Meta hires", "https://www.metacareers.com/hiring-process/"],
    [
      "Interview preparation",
      "https://www.metacareers.com/blog/preparing-for-your-software-engineering-interview-at-meta/",
    ],
  ],
  "company-microsoft": [
    ["aspnet-core", "cloud-computing", "ai-engineer"],
    ["How Microsoft hires", "https://careers.microsoft.com/v2/global/en/hiring-tips"],
    [
      "Interview tips",
      "https://careers.microsoft.com/v2/global/en/hiring-tips/interview-tips.html",
    ],
  ],
  "company-netflix": [
    ["backend", "spring-boot", "system-design"],
    ["Culture memo", "https://jobs.netflix.com/culture"],
    ["Netflix careers", "https://explore.jobs.netflix.net/careers"],
  ],
  "company-nvidia": [
    ["cpp", "machine-learning", "inference-engineering"],
    [
      "University hiring",
      "https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/",
    ],
  ],
  "company-openai": [
    ["ai-engineer", "machine-learning", "inference-engineering"],
    ["Interview guide", "https://openai.com/interview-guide/"],
  ],
  "company-oracle": [
    ["sql", "java", "cloud-computing"],
    ["Students and graduates", "https://www.oracle.com/careers/students-grads/"],
    interviewHandbook,
  ],
  "company-paypal": [
    ["backend", "api-design", "cyber-security"],
    ["Interviewing", "https://careers.pypl.com/how-we-recruit/Interviewing/default.aspx"],
    [
      "Internship application tips",
      "https://careers.pypl.com/blog/blog-details/2023/Application-and-Resume-Tips-for-Tech-Focused-Internships/default.aspx",
    ],
  ],
  "company-pwc": [
    ["data-analyst", "cloud-computing", "cyber-security"],
    [
      "India campus hiring",
      "https://jobs-ta.pwc.com/global/en/ACs-in-India-Entry-Level-Campus-Recruitment-Process",
    ],
    ["India careers FAQ", "https://jobs-ta.pwc.com/global/en/ACs-in-India-Careers-FAQ"],
  ],
  "company-riot-games": [
    ["game-developer", "server-side-game-developer", "cpp"],
    ["Student internships", "https://www.riotgames.com/en/emerging-talent/student-internships"],
    ["Work at Riot", "https://www.riotgames.com/en/work-with-us"],
  ],
  "company-salesforce": [
    ["full-stack", "java", "ai-agents"],
    ["How Salesforce hires", "https://www.salesforce.com/company/careers/culture/how-we-hire/"],
    ["Internships", "https://careers.salesforce.com/en/university/internships/"],
  ],
  "company-samsung": [
    ["android", "cpp", "machine-learning"],
    ["Samsung India careers", "https://www.samsung.com/in/about-us/careers/"],
    ["Samsung Research careers", "https://research.samsung.com/careers"],
  ],
  "company-shopify": [
    ["ruby-on-rails", "react", "system-design"],
    ["Technical interview", "https://shopify.engineering/nail-your-technical-shopify-interview"],
    ["Internship guide", "https://shopify.engineering/shopify-engineering-internship-guide"],
  ],
  "company-tesla": [
    ["cpp", "python", "machine-learning"],
    ["Intern resources", "https://www.tesla.com/careers/intern-resources"],
  ],
  "company-two-sigma": [
    ["ai-data-scientist", "python", "java"],
    ["Interview process", "https://www.twosigma.com/interviewing-at-two-sigma/"],
    [
      "Software engineering interviews",
      "https://www.twosigma.com/careers/interviewing-for-software-engineering/",
    ],
  ],
  "company-uber": [
    ["golang", "backend", "system-design"],
    ["How Uber hires", "https://jobs.uber.com/en/what-moves-us/how-we-hire/"],
    ["Emerging talent", "https://jobs.uber.com/en/teams/emerging-talent/"],
  ],
  "company-walmart": [
    ["backend", "java", "data-engineer"],
    ["How Walmart hires", "https://careers.walmart.com/us/en/how-we-hire"],
    ["Students and new grads", "https://careers.walmart.com/students-and-new-grads"],
  ],
};

export const linkedSheetIds = Object.keys(linksBySheet);

/** Link groups for a sheet, or an empty list when it has none. */
export function companyLinkGroups(sheetId) {
  const entry = linksBySheet[sheetId];
  if (!entry) return [];
  const [roadmaps, ...hiring] = entry;
  return [
    {
      label: "Roadmaps",
      links: roadmaps.map((slug) => ({
        title: roadmapTitles[slug],
        url: `https://roadmap.sh/${slug}`,
      })),
    },
    { label: "Get hired", links: hiring.map(([title, url]) => ({ title, url })) },
  ];
}
