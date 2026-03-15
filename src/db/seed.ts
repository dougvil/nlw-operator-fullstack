import { faker } from "@faker-js/faker"
import * as dotenv from "dotenv"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

dotenv.config({ path: ".env.local" })

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

// ─── Static fixtures ────────────────────────────────────────────────────────

const LANGUAGES = schema.languageEnum.enumValues
const VERDICTS = schema.verdictEnum.enumValues
const SEVERITIES = schema.issueSeverityEnum.enumValues

/** Roast phrases indexed by verdict severity */
const ROAST_PHRASES: Record<string, string[]> = {
  catastrophic: [
    "this code looks like it was written during a power outage... in 2005.",
    "i've seen better logic in a Magic 8-Ball.",
    "congratulations — you've reinvented the worst wheel in history.",
    "this is what happens when Stack Overflow goes offline.",
    "if spaghetti could cry, it would look at this and feel better about itself.",
    "i had to take a coffee break just to recover from reading this.",
    "somewhere, a senior dev is having a nightmare about this exact code.",
    "this code is what YOLO looks like in production.",
    "eval() with user input. bold. criminally bold.",
    "i didn't know it was possible to violate this many best practices in 3 lines.",
  ],
  needs_serious_help: [
    "it works, technically. like a car held together with duct tape works.",
    "i see potential. potential for a complete rewrite.",
    "at least you're consistent — consistently wrong.",
    "this is what 'move fast and break things' looks like at the DB layer.",
    "future you is already crying in the pull request comments.",
    "you invented a new anti-pattern. i'm genuinely impressed.",
    "null checks are just a suggestion to you, apparently.",
    "this would fail a junior developer whiteboard interview.",
    "the variable names alone gave me an existential crisis.",
    "you have a gift for making simple things unnecessarily complicated.",
  ],
  needs_improvement: [
    "not bad, not good. the beige wall of code.",
    "it runs, but it definitely doesn't spark joy.",
    "readable to you, a mystery to everyone else.",
    "there's a beautiful refactor hiding in there. you just gotta find it.",
    "you're 60% of the way to code that doesn't make me wince.",
    "this is fine. fine is the enemy of great.",
    "it's giving 'written on a Friday afternoon before a long weekend'.",
    "a few more abstractions and this could almost be proud of itself.",
  ],
  acceptable: [
    "solid enough. you've clearly suffered before and learned from it.",
    "clean, clear, almost boring. that's a compliment.",
    "this code tells a story. it's not a thriller, but it's coherent.",
    "no red flags, no highlights. the beige of good code.",
    "your future self will thank you for naming those variables properly.",
    "this is what professional mediocrity looks like — and that's a good thing.",
  ],
  clean_code: [
    "clean, purposeful, idiomatic. who taught you to code?",
    "this is the kind of code that makes other developers say 'oh, finally'.",
    "readable, testable, single-responsibility. a rare sighting.",
    "this code is so clean I'm suspicious. are you sure you wrote this?",
    "10/10 would merge without a comment.",
    "i'd frame this and put it on a wall.",
  ],
}

const ISSUE_TEMPLATES = [
  {
    severity: "critical" as const,
    title: "SQL injection vulnerability",
    description:
      "user input is concatenated directly into the query string. use parameterized queries or an ORM.",
  },
  {
    severity: "critical" as const,
    title: "eval() with user input",
    description:
      "eval() executes arbitrary code. never pass user-controlled data to eval().",
  },
  {
    severity: "critical" as const,
    title: "missing authentication check",
    description:
      "this route modifies data but never verifies the caller's identity.",
  },
  {
    severity: "critical" as const,
    title: "hardcoded credentials",
    description:
      "passwords and API keys must live in environment variables, never in source code.",
  },
  {
    severity: "warning" as const,
    title: "using var instead of const/let",
    description:
      "var is function-scoped and leads to hoisting bugs. use const by default, let when reassignment is needed.",
  },
  {
    severity: "warning" as const,
    title: "imperative loop pattern",
    description:
      "for loops are verbose and error-prone. use .reduce() or .map() for cleaner, functional transformations.",
  },
  {
    severity: "warning" as const,
    title: "missing error handling",
    description:
      "async operations can fail. wrap in try/catch or propagate errors explicitly.",
  },
  {
    severity: "warning" as const,
    title: "deeply nested callbacks",
    description:
      "callback nesting beyond 2 levels is a readability hazard. refactor with async/await.",
  },
  {
    severity: "warning" as const,
    title: "magic numbers without constants",
    description:
      "unexplained numeric literals make code impossible to maintain. extract to named constants.",
  },
  {
    severity: "warning" as const,
    title: "console.log left in production code",
    description:
      "debug statements should not reach production. use a proper logging library.",
  },
  {
    severity: "good" as const,
    title: "clear naming conventions",
    description:
      "descriptive, self-documenting names communicate intent without comments.",
  },
  {
    severity: "good" as const,
    title: "single responsibility principle",
    description:
      "the function does one thing well — no side effects, no mixed concerns.",
  },
  {
    severity: "good" as const,
    title: "early returns reduce nesting",
    description:
      "guard clauses at the top of the function improve readability significantly.",
  },
  {
    severity: "good" as const,
    title: "immutable data preferred",
    description:
      "using const and avoiding mutation makes the data flow much easier to trace.",
  },
]

const CODE_SNIPPETS: Record<string, string[]> = {
  javascript: [
    `eval(prompt("enter code"))\ndocument.write(response)\n// trust the user lol`,
    `var total = 0\nfor (var i = 0; i < items.length; i++) {\n  total = total + items[i].price\n}\nreturn total`,
    `const getData = (id) => {\n  fetch('/api/data/' + id)\n    .then(r => r.json())\n    .then(d => { data = d })\n}`,
    `function doEverything(user, db, email, log, cache) {\n  // 200 lines of mixed concerns\n}`,
    `const pass = "admin123"\nconst url = "mysql://root:admin123@localhost/prod"`,
  ],
  typescript: [
    `const user = getUser(id) as any\nconsole.log(user.profile.name)`,
    `function fetchUser(id: any): any {\n  return db.query("SELECT * FROM users WHERE id = " + id)\n}`,
    `type Props = {\n  data: any\n  callback: any\n  options: any\n}`,
    `// @ts-ignore\nconst result = dangerousOperation(input)`,
  ],
  python: [
    `exec(input("code: "))\nprint("done")`,
    `def get_user(id):\n    query = "SELECT * FROM users WHERE id = " + str(id)\n    return db.execute(query)`,
    `password = "supersecret123"\napi_key = "sk-abc123xyz"`,
    `def do_thing(a,b,c,d,e,f,g):\n    if a:\n        if b:\n            if c:\n                return g(a,b,c,d,e,f)`,
  ],
  sql: [
    `SELECT * FROM users WHERE name = '` + "' + username + '",
    `DROP TABLE IF EXISTS users;\nDROP TABLE IF EXISTS orders;\n-- migration cleanup`,
    `SELECT *\nFROM orders o, users u, products p\nWHERE o.user = u.id AND o.product = p.id`,
  ],
  rust: [
    `fn main() {\n    let v: Vec<i32> = vec![1, 2, 3];\n    println!("{}", v[10]);\n}`,
    `unsafe {\n    let ptr = 0x0 as *const i32;\n    println!("{}", *ptr);\n}`,
  ],
  go: [
    `func getUser(id string) User {\n    row := db.QueryRow("SELECT * FROM users WHERE id = " + id)\n    // ...\n}`,
    `err := doSomething()\nif err != nil {\n    _ = err // suppress\n}`,
  ],
  java: [
    `String query = "SELECT * FROM users WHERE user = '" + username + "'";\nstmt.execute(query);`,
    `public static Object getInstance() {\n    if (instance == null) instance = new Object();\n    return instance; // not thread-safe\n}`,
  ],
  bash: [
    `#!/bin/bash\neval "$1"\necho "command executed"`,
    `rm -rf /$USER_DIR # careful with that space`,
    `curl http://example.com/script.sh | bash`,
  ],
  html: [
    `<div onclick="eval(document.getElementById('i').value)">\n  <input id="i" /><button>run</button>\n</div>`,
    `<script>document.write('<img src=x onerror=alert(1)>')</script>`,
  ],
  css: [
    `* { !important; margin: 0 !important; padding: 0 !important; }`,
    `#app { position: absolute; top: 0; left: 0; width: 9999px; }`,
  ],
  json: [
    `{\n  "password": "admin123",\n  "api_key": "sk-prod-abc123",\n  "debug": true\n}`,
  ],
  other: [
    `// TODO: fix this later\n// TODO: also fix that\n// TODO: and this too`,
    `// i have no idea why this works but don't touch it`,
  ],
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickRandomN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, n)
}

/** Score range per verdict */
function scoreForVerdict(verdict: string): string {
  const ranges: Record<string, [number, number]> = {
    catastrophic: [0, 2.9],
    needs_serious_help: [3.0, 4.9],
    needs_improvement: [5.0, 6.9],
    acceptable: [7.0, 8.4],
    clean_code: [8.5, 10.0],
  }
  const [min, max] = ranges[verdict]
  return (Math.random() * (max - min) + min).toFixed(2)
}

function codeSnippetFor(language: string): string {
  const snippets = CODE_SNIPPETS[language] ?? CODE_SNIPPETS.other
  return pickRandom(snippets)
}

function issueCountForVerdict(verdict: string): number {
  const counts: Record<string, [number, number]> = {
    catastrophic: [3, 4],
    needs_serious_help: [2, 4],
    needs_improvement: [2, 3],
    acceptable: [1, 2],
    clean_code: [1, 2],
  }
  const [min, max] = counts[verdict]
  return faker.number.int({ min, max })
}

// ─── Worst-code fixtures (always seeded, score near zero) ───────────────────

const WORST_CODE_FIXTURES = [
  {
    language: "javascript" as const,
    verdict: "catastrophic" as const,
    score: "0.4",
    roastPhrase: "eval() with user input. bold. criminally bold.",
    code: `var password = "admin123"
var db_url = "mysql://root:admin123@prod-server/users"

function doEverything(req, res) {
  var query = "SELECT * FROM users WHERE id = " + req.params.id
  var result = eval("db.execute('" + query + "')")
  if (result) {
    for (var i = 0; i < result.length; i++) {
      console.log(result[i])
      if (result[i].role == "admin") {
        res.send(JSON.stringify(result[i]))
        sendEmail(result[i].email, password)
        updateLog(result[i].id, new Date())
      }
    }
  }
}`,
  },
  {
    language: "python" as const,
    verdict: "catastrophic" as const,
    score: "0.2",
    roastPhrase:
      "i didn't know it was possible to violate this many best practices in 3 lines.",
    code: `password = "supersecret123"
api_key = "sk-prod-9f8a7b6c"

def process_user_data(data, db, cache, log, mailer, flag, retry):
    if data:
        if db:
            if flag == True:
                query = "SELECT * FROM users WHERE email = '" + data['email'] + "'"
                result = db.execute(query)
                if result:
                    for row in result:
                        cache.set(row['id'], row)
                        log.write(str(row))
                        if retry:
                            mailer.send(row['email'], password)
                        return row`,
  },
  {
    language: "typescript" as const,
    verdict: "catastrophic" as const,
    score: "0.1",
    roastPhrase: "this code is what YOLO looks like in production.",
    code: `const SECRET_KEY = "jwt-super-secret-dont-tell"
const DB_PASS = "root123"

function authenticateAndProcess(req: any, res: any, db: any): any {
  const token = req.headers['x-token']
  // @ts-ignore
  const user = eval("verifyToken('" + token + "', '" + SECRET_KEY + "')")
  const query = "SELECT * FROM accounts WHERE user_id = " + user.id
  const data = db.query(query)
  console.log("user data:", data)
  for (var i = 0; i < data.length; i++) {
    if (data[i].balance > 0) {
      data[i].balance -= 10
      db.query("UPDATE accounts SET balance = " + data[i].balance + " WHERE id = " + data[i].id)
    }
  }
  res.send(data)
}`,
  },
]

// ─── Seed ───────────────────────────────────────────────────────────────────

async function seed() {
  console.log("🌱 clearing existing seed data…")
  await db.delete(schema.diffs)
  await db.delete(schema.issues)
  await db.delete(schema.submissions)

  console.log("🌱 seeding 3 worst-code roasts…")

  for (const fixture of WORST_CODE_FIXTURES) {
    const lineCount = fixture.code.split("\n").length

    const [submission] = await db
      .insert(schema.submissions)
      .values({
        code: fixture.code,
        language: fixture.language,
        line_count: lineCount,
        roast_mode: true,
        score: fixture.score,
        verdict: fixture.verdict,
        roast_text: fixture.roastPhrase,
        created_at: faker.date.recent({ days: 90 }),
      })
      .returning({ id: schema.submissions.id })

    const selectedIssues = pickRandomN(
      ISSUE_TEMPLATES.filter((i) => i.severity === "critical"),
      3,
    )

    await db.insert(schema.issues).values(
      selectedIssues.map((issue, idx) => ({
        submission_id: submission.id,
        severity: issue.severity,
        title: issue.title,
        description: issue.description,
        display_order: idx + 1,
      })),
    )

    const improvedCode = fixture.code
      .replace(/var /g, "const ")
      .replace(/eval\(/g, "// eval( -- removed for safety\n// ")
      .replace(/console\.log/g, "logger.debug")

    await db.insert(schema.diffs).values({
      submission_id: submission.id,
      original_code: fixture.code,
      improved_code: improvedCode,
    })
  }

  console.log("🌱 seeding 100 roasts…")

  for (let i = 0; i < 100; i++) {
    const verdict = pickRandom(VERDICTS)
    const language = pickRandom(LANGUAGES)
    const code = codeSnippetFor(language)
    const score = scoreForVerdict(verdict)
    const roastPhrase = pickRandom(ROAST_PHRASES[verdict])
    const lineCount = code.split("\n").length
    const roastMode = faker.datatype.boolean({ probability: 0.4 })
    const createdAt = faker.date.recent({ days: 90 })

    // ── submission ──
    const [submission] = await db
      .insert(schema.submissions)
      .values({
        code,
        language,
        line_count: lineCount,
        roast_mode: roastMode,
        score,
        verdict,
        roast_text: roastPhrase,
        created_at: createdAt,
      })
      .returning({ id: schema.submissions.id })

    // ── issues ──
    const issueCount = issueCountForVerdict(verdict)
    const selectedIssues = pickRandomN(ISSUE_TEMPLATES, issueCount)

    await db.insert(schema.issues).values(
      selectedIssues.map((issue, idx) => ({
        submission_id: submission.id,
        severity: issue.severity,
        title: issue.title,
        description: issue.description,
        display_order: idx + 1,
      })),
    )

    // ── diff ──
    const improvedCode = code
      .replace(/var /g, "const ")
      .replace(/eval\(/g, "// eval( -- removed for safety\n// ")
      .replace(/console\.log/g, "logger.debug")

    await db.insert(schema.diffs).values({
      submission_id: submission.id,
      original_code: code,
      improved_code: improvedCode,
    })

    if ((i + 1) % 10 === 0) {
      console.log(`  ✓ ${i + 1}/100`)
    }
  }

  console.log("✅ seed complete")
  process.exit(0)
}

seed().catch((err) => {
  console.error("❌ seed failed:", err)
  process.exit(1)
})
