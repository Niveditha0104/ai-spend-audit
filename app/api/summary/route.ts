import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { totalSpend, totalSaving, toolsList, issues, useCase, teamSize } = await req.json();

  const prompt = `You are an AI spend analyst. A team of ${teamSize} people using AI tools for ${useCase} has the following subscriptions: ${toolsList}. Their total monthly spend is $${totalSpend}. Analysis found these issues: ${issues || "none — their stack is well optimized"}. They could save $${totalSaving}/month by making changes.

Write a 3-sentence personalized audit summary for this team. Be specific, mention actual tools and numbers, and end with one clear recommendation. Do not use bullet points. Write in second person (you/your).`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  const summary = data.content?.[0]?.text || "";
  return NextResponse.json({ summary });
}