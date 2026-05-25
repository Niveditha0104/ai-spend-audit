# Tests

## Test Strategy
The core logic of SpendLens is the audit engine — a pure function that takes form state and returns recommendations. This is the highest value thing to test because it directly affects the accuracy of savings calculations shown to users.

## Test Cases

### Test 1 — Cursor Business with small team flags overspending
**Input:** Cursor, Business plan, 2 seats, $80/month
**Expected output:** status = overspending, recommendedAction = "Downgrade to Pro plan", potentialSaving = 40
**Reasoning:** Business plan at 2 seats wastes $20/user/month vs Pro. Saving = 2 seats x $20 = $40.

### Test 2 — Cursor Pro with small team is optimal
**Input:** Cursor, Pro plan, 2 seats, $40/month
**Expected output:** status = optimal, potentialSaving = 0
**Reasoning:** Pro is the correct plan for a 2-person team. No overspending.

### Test 3 — Claude Team with 2 seats flags overspending
**Input:** Claude, Team plan, 2 seats, $60/month
**Expected output:** status = overspending, recommendedAction = "Switch to Pro individual plans", potentialSaving = 20
**Reasoning:** Team at $30/user is only cost-effective at 3+ seats. Two Pro plans at $20 each = $40 total. Saving = $20.

### Test 4 — GitHub Copilot Enterprise with small team flags overspending
**Input:** GitHub Copilot, Enterprise plan, 5 seats, $195/month
**Expected output:** status = overspending, recommendedAction = "Downgrade to Business plan", potentialSaving = 100
**Reasoning:** Enterprise adds features only valuable at 20+ seats. Business at $19/user = $95 total. Saving = 5 x $20 = $100.

### Test 5 — Windsurf Teams with small team flags overspending
**Input:** Windsurf, Teams plan, 2 seats, $70/month
**Expected output:** status = overspending, recommendedAction = "Switch to Pro individual plans", potentialSaving = 40
**Reasoning:** Teams at $35/user not justified for 2 people. Pro at $15/user = $30 total. Saving = 2 x $20 = $40.

### Test 6 — Claude Max for writing use case flags overspending
**Input:** Claude, Max plan, 1 seat, $100/month, use case = writing
**Expected output:** status = overspending, recommendedAction = "Downgrade to Pro plan"
**Reasoning:** Claude Max is for heavy coding workloads. Writers rarely hit Pro limits.

### Test 7 — Multiple tools all optimal returns zero total saving
**Input:** Cursor Pro 3 seats, GitHub Copilot Business 3 seats, ChatGPT Plus 1 seat
**Expected output:** all results status = optimal, total saving = 0

## How to Run Tests

Install Jest:
```bash
npm install --save-dev jest @types/jest ts-jest
```

Run tests:
```bash
npm test
```

## Automated Test File
See `__tests__/auditEngine.test.ts` for the automated test implementation.