# Reflection

## What I Built
SpendLens is an AI spend audit tool that helps startup founders identify overspending on AI tool subscriptions. Users enter their current AI tools, plans, seat counts, and monthly spend. The audit engine analyses their stack against known pricing rules and recommends specific downgrades or plan switches, with exact monthly and annual savings figures.

## What Went Well

### The audit engine logic
The rule-based audit engine turned out to be more nuanced than I expected. Each tool has different pricing tiers with different breakpoints — for example Cursor Business only makes sense at 3+ seats, while ChatGPT Enterprise only makes sense at 15+ seats. Mapping out these rules forced me to really understand the pricing of each tool deeply.

### Next.js App Router routing
The folder-based routing in Next.js App Router made it very easy to create the two-page flow. Creating app/audit/page.tsx automatically created the /audit route with no configuration needed.

### Supabase setup
Setting up Supabase with row level security was simpler than expected. The free tier is more than sufficient for this use case and the client SDK made the email capture integration straightforward.

## What Was Hard

### Node.js version compatibility
The biggest technical blocker was a Tailwind CSS v4 native binding error caused by running Node.js v18. Tailwind v4 requires Node v20+. This took significant time to debug and resolve by upgrading Node.js.

### Understanding the assignment scope
The assignment is entrepreneurial in nature — it requires thinking about GTM strategy, economics, and user interviews, not just writing code. Shifting from pure coding mode to product thinking mode was an adjustment.

### Keeping commits on separate calendar days
The requirement for commits on 5+ distinct days means you cannot just build everything in one sitting. This forced a more disciplined daily cadence which actually produced better results.

## What I Would Do Differently
- Start with user interviews before writing any code to validate the tool list and audit rules
- Add a shareable URL feature so users can send their audit results to teammates
- Integrate real-time pricing data via web scraping instead of hardcoded prices
- Add a comparison mode — enter two plans and see which is cheaper for your team size

## What I Learned
- Next.js App Router conventions and serverless API routes
- Supabase client-side integration with row level security
- How to think about a product from economics and GTM perspective, not just as a coding exercise
- The importance of daily commits and documented progress for async evaluation

## Honest Assessment
The core audit engine covers 6 tools with meaningful rule-based logic. The UI is clean and functional. The Supabase lead capture works. The main missing feature is the AI-generated summary which requires Anthropic API credits. If I had more time I would add shareable URLs, more tools, and automated price verification.