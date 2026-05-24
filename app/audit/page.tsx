"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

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

const TOOL_NAMES: Record<string, string> = {
  cursor: "Cursor",
  "github-copilot": "GitHub Copilot",
  claude: "Claude",
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  windsurf: "Windsurf",
};

function runAuditEngine(form: FormState): AuditResult[] {
  const results: AuditResult[] = [];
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
        reason = "Business plan suits teams of 3+. Pro at $20/user covers your needs.";
      } else if (plan === "Enterprise" && seats < 10) {
        saving = seats * 60; action = "Downgrade to Business plan"; status = "overspending";
        reason = "Enterprise is only justified for 10+ seats with SSO. Business at $40/user fits your team.";
      }
    } else if (id === "github-copilot") {
      if (plan === "Enterprise" && seats < 20) {
        saving = seats * 20; action = "Downgrade to Business plan"; status = "overspending";
        reason = "Copilot Enterprise is only valuable at 20+ seats. Business at $19/user covers your needs.";
      } else if (plan === "Business" && seats <= 3) {
        saving = seats * 9; action = "Consider Individual plan"; status = "review";
        reason = "For under 4 people, Individual plans at $10/user may be sufficient.";
      }
    } else if (id === "claude") {
      if (plan === "Team" && seats <= 2) {
        saving = seats * 10; action = "Switch to Pro individual plans"; status = "overspending";
        reason = "Claude Team at $30/user is cost-effective only at 3+ seats. Two Pro plans save $20/month.";
      } else if (plan === "Max" && (form.useCase === "writing" || form.useCase === "research")) {
        saving = spend * 0.6; action = "Downgrade to Pro plan"; status = "overspending";
        reason = "Claude Max is for heavy coding workloads. For writing/research, Pro limits are rarely hit.";
      }
    } else if (id === "chatgpt") {
      if (plan === "Team" && seats <= 2) {
        saving = seats * 10; action = "Switch to Plus individual plans"; status = "overspending";
        reason = "ChatGPT Team adds workspace features not needed for 1-2 users. Plus saves $10/user/month.";
      } else if (plan === "Enterprise" && seats < 15) {
        saving = spend * 0.4; action = "Downgrade to Team plan"; status = "overspending";
        reason = "ChatGPT Enterprise suits 15+ seat deployments. Team plan covers smaller groups.";
      }
    } else if (id === "gemini") {
      if (plan === "Ultra" && form.useCase !== "coding") {
        saving = spend * 0.5; action = "Downgrade to Pro plan"; status = "overspending";
        reason = "Gemini Ultra is best for complex coding. For other use cases, Pro delivers similar results.";
      }
    } else if (id === "windsurf") {
      if (plan === "Teams" && seats <= 3) {
        saving = seats * 20; action = "Switch to Pro individual plans"; status = "overspending";
        reason = "Windsurf Teams at $35/user is not needed for small teams. Pro at $15/user is sufficient.";
      }
    }

    results.push({ toolId: id, toolName: name, currentPlan: plan, currentSpend: spend, recommendedAction: action, potentialSaving: Math.round(saving), reason, status });
  });
  return results;
}

export default function AuditPage() {
  const router = useRouter();
  const [results, setResults] = useState<AuditResult[]>([]);
  const [form, setForm] = useState<FormState | null>(null);
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [aiSummary, setAiSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("auditForm");
    if (!saved) { router.push("/"); return; }
    const parsed: FormState = JSON.parse(saved);
    setForm(parsed);
    const auditResults = runAuditEngine(parsed);
    setResults(auditResults);
    fetchAiSummary(parsed, auditResults);
  }, [router]);

  const fetchAiSummary = async (formData: FormState, auditResults: AuditResult[]) => {
    setSummaryLoading(true);
    try {
      const totalSpend = Object.values(formData.tools).filter(t => t.enabled).reduce((s, t) => s + Number(t.monthlySpend), 0);
      const totalSaving = auditResults.reduce((s, r) => s + r.potentialSaving, 0);
      const toolsList = auditResults.map(r => `${r.toolName} (${r.currentPlan}, $${r.currentSpend}/mo)`).join(", ");
      const issues = auditResults.filter(r => r.status !== "optimal").map(r => `${r.toolName}: ${r.recommendedAction}`).join("; ");

      const response = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalSpend, totalSaving, toolsList, issues, useCase: formData.useCase, teamSize: formData.teamSize }),
      });
      const data = await response.json();
      setAiSummary(data.summary);
    } catch {
      setAiSummary("");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleNotify = async () => {
    if (!email || !form) return;
    setEmailStatus("loading");
    const totalSpend = Object.values(form.tools).filter(t => t.enabled).reduce((s, t) => s + Number(t.monthlySpend), 0);
    const totalSaving = results.reduce((s, r) => s + r.potentialSaving, 0);
    const { error } = await supabase.from("leads").insert({
      email,
      team_size: form.teamSize,
      monthly_spend: totalSpend,
      annual_saving: totalSaving * 12,
      use_case: form.useCase,
    });
    if (error) { setEmailStatus("error"); return; }
    setEmailStatus("success");
  };

  if (!form) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;

  const totalSpend = Object.values(form.tools).filter(t => t.enabled).reduce((s, t) => s + Number(t.monthlySpend), 0);
  const totalSaving = results.reduce((s, r) => s + r.potentialSaving, 0);
  const annualSaving = totalSaving * 12;

  const statusColor = { overspending: "border-red-200 bg-red-50", review: "border-yellow-200 bg-yellow-50", optimal: "border-green-200 bg-green-50" };
  const statusBadge = { overspending: "bg-red-100 text-red-700", review: "bg-yellow-100 text-yellow-700", optimal: "bg-green-100 text-green-700" };
  const statusLabel = { overspending: "Overspending", review: "Worth reviewing", optimal: "Optimized" };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SpendLens</h1>
            <p className="text-sm text-gray-500">Your Audit Results</p>
          </div>
          <button onClick={() => router.push("/")} className="text-sm text-blue-600 hover:underline">← Edit inputs</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Current Monthly Spend</p>
            <p className="text-3xl font-bold text-gray-900">${totalSpend}</p>
          </div>
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Monthly Savings Available</p>
            <p className="text-3xl font-bold text-red-600">${totalSaving}</p>
          </div>
          <div className="bg-white rounded-2xl border border-green-200 p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Annual Savings Available</p>
            <p className="text-3xl font-bold text-green-600">${annualSaving}</p>
          </div>
        </div>

        {(summaryLoading || aiSummary) && (
          <div className="bg-white border border-blue-200 rounded-2xl p-6 mb-8">
            <p className="text-sm font-semibold text-blue-600 mb-2">AI Audit Summary</p>
            {summaryLoading ? (
              <p className="text-gray-400 text-sm animate-pulse">Generating your personalized summary...</p>
            ) : (
              <p className="text-gray-700 leading-relaxed">{aiSummary}</p>
            )}
          </div>
        )}

        {totalSaving > 500 && (
          <div className="bg-blue-600 text-white rounded-2xl p-6 mb-8 text-center">
            <p className="text-xl font-bold mb-2">You could save ${annualSaving}/year</p>
            <p className="text-blue-100 mb-4">Credex offers discounted AI credits that could save you even more.</p>
            <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer" className="bg-white text-blue-600 font-semibold px-6 py-2 rounded-lg hover:bg-blue-50">
              Book a Credex Consultation
            </a>
          </div>
        )}

        <div className="space-y-4 mb-10">
          {results.map((r) => (
            <div key={r.toolId} className={`rounded-2xl border p-6 ${statusColor[r.status]}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{r.toolName}</h3>
                  <p className="text-sm text-gray-500">{r.currentPlan} plan · ${r.currentSpend}/month</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusBadge[r.status]}`}>{statusLabel[r.status]}</span>
                  {r.potentialSaving > 0 && <p className="text-sm font-bold text-red-600 mt-1">Save ${r.potentialSaving}/mo</p>}
                </div>
              </div>
              <p className="font-medium text-gray-800 mb-1">{r.recommendedAction}</p>
              <p className="text-sm text-gray-600">{r.reason}</p>
            </div>
          ))}
        </div>

        {totalSaving === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center mb-8">
            <p className="text-green-800 font-semibold text-lg">You are spending well.</p>
            <p className="text-green-700 text-sm mt-1">Your current AI stack looks optimized for your team size and use case.</p>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
          <p className="font-semibold text-gray-900 mb-1">Want to be notified of new optimizations?</p>
          <p className="text-sm text-gray-500 mb-4">We will alert you when better deals apply to your stack.</p>
          {emailStatus === "success" ? (
            <p className="text-green-600 font-medium">You are on the list.</p>
          ) : (
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={handleNotify}
                disabled={emailStatus === "loading"}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {emailStatus === "loading" ? "Saving..." : "Notify me"}
              </button>
            </div>
          )}
          {emailStatus === "error" && <p className="text-red-500 text-sm mt-2">Something went wrong. Please try again.</p>}
        </div>
      </main>
    </div>
  );
}