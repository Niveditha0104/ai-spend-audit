# Architecture

## Overview
SpendLens is a Next.js 16 application that audits AI tool subscriptions and recommends cost optimizations. It is a client-rendered single-page app with two routes and a serverless API endpoint.

## Tech Stack
- **Framework:** Next.js 16 (App Router) with TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** Supabase (PostgreSQL) for lead capture
- **Deployment:** Vercel (serverless, edge network)
- **AI Summary:** Anthropic Claude API (claude-sonnet-4-20250514)

## Directory Structure
ai-spend-audit/
├── app/
│   ├── page.tsx
│   ├── audit/
│   │   └── page.tsx
│   ├── api/
│   │   └── summary/
│   │       └── route.ts
│   └── globals.css
├── lib/
│   └── supabase.ts
├── public/
└── .env.local

## Data Flow
1. User fills the spend form on `/` — data saved to localStorage
2. User clicks Get My Free Audit — routed to `/audit`
3. Audit page reads localStorage, runs the audit engine client-side
4. Audit engine applies rule-based logic per tool and returns recommendations
5. Page calls `/api/summary` which sends data to Anthropic API for a summary
6. User enters email — saved directly to Supabase leads table via client SDK

## Audit Engine Logic
The audit engine is a pure function `runAuditEngine(form)` that takes the form state and returns an array of results. For each enabled tool it checks:
- Plan vs team size (e.g. Business plan with under 3 seats = overspending)
- Plan vs use case (e.g. Claude Max for writing = overspending)
- Returns status: overspending | review | optimal

## Database Schema
```sql
create table leads (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  team_size integer,
  monthly_spend numeric,
  annual_saving numeric,
  use_case text,
  created_at timestamp with time zone default now()
);
```

## Security
- Row Level Security enabled on leads table
- Supabase anon key is publishable — safe for client-side use with RLS
- No sensitive data stored client-side beyond form inputs
- Environment variables never committed to Git