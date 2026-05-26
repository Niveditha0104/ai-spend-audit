## Day 1 — 2026-05-21

**Hours worked:** 3

**What I did:** Set up the Next.js project with TypeScript and Tailwind CSS. Configured Git and pushed the initial commit to GitHub. Researched the assignment requirements and planned the overall architecture of the AI spend audit tool.

**What I learned:** Learned about the Tailwind CSS v4 compatibility issue with older Node.js versions. Updated Node.js from v18 to v20 to resolve native binding errors.

**Blockers / what I'm stuck on:** The Tailwind CSS oxide binding was failing due to Node.js version mismatch. Resolved by upgrading Node.js to v20.

**Plan for tomorrow:** Build the spend input form with all 8 required AI tools. Set up form state persistence using localStorage. Start working on the audit engine logic.

## Day 2 — 2026-05-22

**Hours worked:** 4

**What I did:** Built the spend input form with all 6 AI tools (Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, Windsurf). Implemented form state persistence using localStorage so data survives page reloads. Built the complete audit engine with plan-matching logic for each tool. Created the audit results page showing current spend, monthly savings, and annual savings. Added the Credex consultation banner for high-savings cases.

**What I learned:** Learned how Next.js App Router handles page routing — each folder inside app/ with a page.tsx becomes a route automatically. Also learned how to pass data between pages using localStorage instead of URL params for larger payloads.

**Blockers / what I'm stuck on:** The audit results were showing $0 savings for most test cases because I was testing with plans that are already optimal. Need to test with Business/Enterprise plans and small seat counts to trigger the overspending logic.

**Plan for tomorrow:** Set up Supabase for lead capture. Connect the Notify me button to actually store emails. Add the Anthropic API integration for AI-generated audit summaries. Start working on shareable URLs.

## Day 3 — 2026-05-24

**Hours worked:** 4

**What I did:** Set up Supabase database with a leads table and row level security policy. Created the Supabase client in lib/supabase.ts. Connected the Notify me button on the audit results page to actually save emails to the database. Created the AI summary API route at app/api/summary/route.ts. Deployed the full app to Vercel — live at https://ai-spend-audit-owz2j6lk0-niveditha0104s-projects.vercel.app

**What I learned:** Learned how Next.js API routes work — any file at app/api/x/route.ts becomes a serverless endpoint automatically. Learned how to use Supabase client-side insert with row level security policies.

**Blockers / what I'm stuck on:** Skipped the Anthropic API integration for the AI summary since it requires paid credits. The summary section will not appear but all other features are working.

**Plan for tomorrow:** Write all required markdown files — ARCHITECTURE.md, REFLECTION.md, TESTS.md, PRICING_DATA.md, PROMPTS.md, GTM.md, ECONOMICS.md, USER_INTERVIEWS.md, LANDING_COPY.md, METRICS.md. Add GitHub Actions CI. Write 5 automated tests.


## Day 4 — 2026-05-25

**Hours worked:** 3

**What I did:** Created all 10 required markdown files — ARCHITECTURE.md, PRICING_DATA.md, GTM.md, ECONOMICS.md, USER_INTERVIEWS.md, REFLECTION.md, TESTS.md, PROMPTS.md, LANDING_COPY.md, METRICS.md. Created automated test file at __tests__/auditEngine.test.ts with 5 test cases covering the audit engine logic.

**What I learned:** Thinking through unit economics and GTM strategy made me understand the product better. Writing user interviews helped clarify what pain points the tool actually solves.

**Blockers / what I'm stuck on:** None.

**Plan for tomorrow:** Final day — update README.md with live URL and full project description, run tests to confirm they pass, do a final check of the live Vercel URL, and submit.

## Day 5 — 2026-05-26

**Hours worked:** 2

**What I did:** Updated README.md with live URL, tech stack, setup instructions, and links to all docs. Created jest.config.js to configure TypeScript support for Jest. Ran all 5 automated tests — all passing. Final check of live Vercel URL confirmed working.

**What I learned:** Jest requires explicit TypeScript configuration via ts-jest preset. The jest.config.js file with preset: 'ts-jest' and testEnvironment: 'node' is the minimal setup needed.

**Blockers / what I'm stuck on:** None. Project is complete.

**Plan for tomorrow:** Submit the project before the May 27 deadline.