# Prompts

## AI Summary Prompt

Used in `app/api/summary/route.ts` to generate the personalized audit summary.

### Why this prompt works
- Gives the model concrete numbers so it cannot hallucinate
- Constrains length to 3 sentences to keep the UI clean
- Second person makes it feel personal, not generic
- Ends with one recommendation so the user knows exactly what to do first