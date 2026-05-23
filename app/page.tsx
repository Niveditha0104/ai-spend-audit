"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AI_TOOLS = [
  {
    id: "cursor",
    name: "Cursor",
    plans: ["Hobby", "Pro", "Business", "Enterprise"],
    basePrices: { Hobby: 0, Pro: 20, Business: 40, Enterprise: 100 },
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    plans: ["Individual", "Business", "Enterprise"],
    basePrices: { Individual: 10, Business: 19, Enterprise: 39 },
  },
  {
    id: "claude",
    name: "Claude",
    plans: ["Free", "Pro", "Max", "Team", "Enterprise", "API direct"],
    basePrices: { Free: 0, Pro: 20, Max: 100, Team: 30, Enterprise: 60, "API direct": 0 },
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    plans: ["Plus", "Team", "Enterprise", "API direct"],
    basePrices: { Plus: 20, Team: 30, Enterprise: 60, "API direct": 0 },
  },
  {
    id: "gemini",
    name: "Gemini",
    plans: ["Pro", "Ultra", "API"],
    basePrices: { Pro: 20, Ultra: 40, API: 0 },
  },
  {
    id: "windsurf",
    name: "Windsurf",
    plans: ["Free", "Pro", "Teams"],
    basePrices: { Free: 0, Pro: 15, Teams: 35 },
  },
];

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

const defaultFormState: FormState = {
  tools: Object.fromEntries(
    AI_TOOLS.map((t) => [
      t.id,
      { enabled: false, plan: t.plans[0], seats: 1, monthlySpend: 0 },
    ])
  ),
  teamSize: 5,
  useCase: "mixed",
};

export default function Home() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(defaultFormState);

  useEffect(() => {
    const saved = localStorage.getItem("auditForm");
    if (saved) setForm(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("auditForm", JSON.stringify(form));
  }, [form]);

  const updateTool = (id: string, field: keyof ToolEntry, value: string | number | boolean) => {
    setForm((prev) => ({
      ...prev,
      tools: {
        ...prev.tools,
        [id]: { ...prev.tools[id], [field]: value },
      },
    }));
  };

  const totalMonthly = Object.values(form.tools)
    .filter((t) => t.enabled)
    .reduce((sum, t) => sum + Number(t.monthlySpend), 0);

  const handleSubmit = () => {
    localStorage.setItem("auditForm", JSON.stringify(form));
    router.push("/audit");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SpendLens</h1>
            <p className="text-sm text-gray-500">AI Tool Spend Auditor</p>
          </div>
          <span className="text-sm text-green-600 font-medium">Free — No signup required</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Are you overpaying for AI tools?
          </h2>
          <p className="text-xl text-gray-600">
            Enter your current AI subscriptions and get an instant audit showing where you can save.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Your AI Tools</h3>
          <div className="space-y-4">
            {AI_TOOLS.map((tool) => {
              const entry = form.tools[tool.id];
              return (
                <div key={tool.id} className={`rounded-xl border p-4 transition-all ${entry.enabled ? "border-blue-200 bg-blue-50" : "border-gray-200 bg-gray-50"}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <input
                      type="checkbox"
                      checked={entry.enabled}
                      onChange={(e) => updateTool(tool.id, "enabled", e.target.checked)}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="font-medium text-gray-900">{tool.name}</span>
                  </div>
                  {entry.enabled && (
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Plan</label>
                        <select
                          value={entry.plan}
                          onChange={(e) => updateTool(tool.id, "plan", e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                          {tool.plans.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Seats</label>
                        <input
                          type="number"
                          min={1}
                          value={entry.seats}
                          onChange={(e) => updateTool(tool.id, "seats", Number(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Monthly Spend ($)</label>
                        <input
                          type="number"
                          min={0}
                          value={entry.monthlySpend}
                          onChange={(e) => updateTool(tool.id, "monthlySpend", Number(e.target.value))}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">About Your Team</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Team Size</label>
              <input
                type="number"
                min={1}
                value={form.teamSize}
                onChange={(e) => setForm((p) => ({ ...p, teamSize: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Primary Use Case</label>
              <select
                value={form.useCase}
                onChange={(e) => setForm((p) => ({ ...p, useCase: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
              >
                <option value="coding">Coding</option>
                <option value="writing">Writing</option>
                <option value="data">Data Analysis</option>
                <option value="research">Research</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          </div>
        </div>

        {totalMonthly > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-center">
            <p className="text-blue-800 font-medium">
              Total monthly AI spend: <span className="text-2xl font-bold">${totalMonthly}</span>
              <span className="text-blue-600 ml-2">(${totalMonthly * 12}/year)</span>
            </p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!Object.values(form.tools).some((t) => t.enabled)}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl text-lg transition-colors"
        >
          Get My Free Audit →
        </button>
      </main>
    </div>
  );
}