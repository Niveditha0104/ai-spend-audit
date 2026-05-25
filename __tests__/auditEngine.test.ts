type ToolEntry = {
  enabled: boolean;
  plan: string;
  seats: number;
  monthlySpend: number;
};

type FormState = {
  tools: Record<string, ToolEntry>;
  teamSize: number;
  useCase: string;
};

type AuditResult = {
  toolId: string;
  toolName: string;
  currentPlan: string;
  currentSpend: number;
  recommendedAction: string;
  potentialSaving: number;
  reason: string;
  status: "overspending" | "optimal" | "review";
};

function runAuditEngine(form: FormState): AuditResult[] {
  const results: AuditResult[] = [];
  const TOOL_NAMES: Record<string, string> = {
    cursor: "Cursor",
    "github-copilot": "GitHub Copilot",
    claude: "Claude",
    chatgpt: "ChatGPT",
    gemini: "Gemini",
    windsurf: "Windsurf",
  };

  Object.entries(form.tools).forEach(([id, entry]) => {
    if (!entry.enabled) return;
    const name = TOOL_NAMES[id] || id;
    const spend = Number(entry.monthlySpend);
    const seats = Number(entry.seats);
    const plan = entry.plan;
    let action = "No change needed";
    let saving = 0;
    let reason = "Your plan looks appropriate.";
    let status: AuditResult["status"] = "optimal";

    if (id === "cursor") {
      if (plan === "Business" && seats <= 2) {
        saving = seats * 20; action = "Downgrade to Pro plan"; status = "overspending";
        reason = "Business plan suits teams of 3+.";
      } else if (plan === "Enterprise" && seats < 10) {
        saving = seats * 60; action = "Downgrade to Business plan"; status = "overspending";
        reason = "Enterprise is only justified for 10+ seats.";
      }
    } else if (id === "github-copilot") {
      if (plan === "Enterprise" && seats < 20) {
        saving = seats * 20; action = "Downgrade to Business plan"; status = "overspending";
        reason = "Copilot Enterprise is only valuable at 20+ seats.";
      } else if (plan === "Business" && seats <= 3) {
        saving = seats * 9; action = "Consider Individual plan"; status = "review";
        reason = "For under 4 people, Individual plans may be sufficient.";
      }
    } else if (id === "claude") {
      if (plan === "Team" && seats <= 2) {
        saving = seats * 10; action = "Switch to Pro individual plans"; status = "overspending";
        reason = "Claude Team is cost-effective only at 3+ seats.";
      } else if (plan === "Max" && (form.useCase === "writing" || form.useCase === "research")) {
        saving = spend * 0.6; action = "Downgrade to Pro plan"; status = "overspending";
        reason = "Claude Max is for heavy coding workloads.";
      }
    } else if (id === "chatgpt") {
      if (plan === "Team" && seats <= 2) {
        saving = seats * 10; action = "Switch to Plus individual plans"; status = "overspending";
        reason = "ChatGPT Team not needed for 1-2 users.";
      } else if (plan === "Enterprise" && seats < 15) {
        saving = spend * 0.4; action = "Downgrade to Team plan"; status = "overspending";
        reason = "ChatGPT Enterprise suits 15+ seat deployments.";
      }
    } else if (id === "windsurf") {
      if (plan === "Teams" && seats <= 3) {
        saving = seats * 20; action = "Switch to Pro individual plans"; status = "overspending";
        reason = "Windsurf Teams not needed for small teams.";
      }
    }

    results.push({ toolId: id, toolName: name, currentPlan: plan, currentSpend: spend, recommendedAction: action, potentialSaving: Math.round(saving), reason, status });
  });
  return results;
}

const makeForm = (toolId: string, plan: string, seats: number, spend: number, useCase = "mixed"): FormState => ({
  tools: { [toolId]: { enabled: true, plan, seats, monthlySpend: spend } },
  teamSize: seats,
  useCase,
});

test("Cursor Business with 2 seats flags overspending", () => {
  const results = runAuditEngine(makeForm("cursor", "Business", 2, 80));
  expect(results[0].status).toBe("overspending");
  expect(results[0].potentialSaving).toBe(40);
});

test("Cursor Pro with 2 seats is optimal", () => {
  const results = runAuditEngine(makeForm("cursor", "Pro", 2, 40));
  expect(results[0].status).toBe("optimal");
  expect(results[0].potentialSaving).toBe(0);
});

test("Claude Team with 2 seats flags overspending", () => {
  const results = runAuditEngine(makeForm("claude", "Team", 2, 60));
  expect(results[0].status).toBe("overspending");
  expect(results[0].potentialSaving).toBe(20);
});

test("GitHub Copilot Enterprise with 5 seats flags overspending", () => {
  const results = runAuditEngine(makeForm("github-copilot", "Enterprise", 5, 195));
  expect(results[0].status).toBe("overspending");
  expect(results[0].potentialSaving).toBe(100);
});

test("Windsurf Teams with 2 seats flags overspending", () => {
  const results = runAuditEngine(makeForm("windsurf", "Teams", 2, 70));
  expect(results[0].status).toBe("overspending");
  expect(results[0].potentialSaving).toBe(40);
});