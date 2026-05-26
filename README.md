# SpendLens — AI Spend Audit Tool

A free 2-minute audit tool that helps startup teams identify overspending on AI subscriptions.

## Live Demo
https://ai-spend-audit-owz2j6lk0-niveditha0104s-projects.vercel.app

## What It Does
- Enter your AI tools, plans, seats, and monthly spend
- Audit engine analyses your stack against known pricing rules
- Get exact recommendations — what to cut, what to downgrade
- See monthly and annual savings figures instantly
- Enter email to get notified of future optimizations

## Tools Covered
Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, Windsurf

## Tech Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Supabase (PostgreSQL) for lead capture
- Vercel for deployment
- Anthropic Claude API for AI summary

## How to Run Locally
```bash
git clone https://github.com/Niveditha0104/ai-spend-audit
cd ai-spend-audit
npm install
npm run dev
```
Open http://localhost:3000

## Environment Variables
NEXT_PUBLIC_SUPABASE_URL=https://nclixsizemijlbedngva.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_8IA_ywIJeILNwo5B0cMYSA_8m_p0FCc

## Project Structure
- `app/page.tsx` — spend input form
- `app/audit/page.tsx` — audit results page
- `app/api/summary/route.ts` — AI summary API route
- `lib/supabase.ts` — Supabase client
- `__tests__/auditEngine.test.ts` — automated tests

## Docs
- [Architecture](ARCHITECTURE.md)
- [Pricing Data](PRICING_DATA.md)
- [GTM Strategy](GTM.md)
- [Economics](ECONOMICS.md)
- [User Interviews](USER_INTERVIEWS.md)
- [Reflection](REFLECTION.md)
- [Tests](TESTS.md)
- [Prompts](PROMPTS.md)
- [Landing Copy](LANDING_COPY.md)
- [Metrics](METRICS.md)