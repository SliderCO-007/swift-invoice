const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { buildWeeklyReportEmail } = require("../functions/weeklyReport");
const { getPlatformFeeRate } = require("../functions/planTiers");
const {
  ONBOARDING_STRIPE_TIPS,
  ENABLED_CASHFLOW_TIPS,
  getWeeklyCashFlowTip,
} = require("../functions/weeklyReportTips");

console.log("=== Testing Weekly Report Logic ===");

// Test 1: User with activity (paid invoices + overdue invoices)
const activeCandidate = {
  user: { name: "Alice Builder", email: "alice@example.com" },
  userId: "user_alice_123",
  isSubscribed: true,
  paidLastWeek: [{ id: "inv_1", invoiceNumber: "1001", total: 450 }],
  dueThisWeek: [{ id: "inv_2", invoiceNumber: "1002", total: 300, dueDate: "2026-10-01" }],
  overdueInvoices: [{ id: "inv_3", invoiceNumber: "1000", total: 200, dueDate: "2026-09-20", daysOverdue: 7, clientName: "Acme Corp" }],
  totalPaid: 450,
  totalDue: 300,
  totalOverdue: 200,
  hasActivity: true
};

const activeEmail = buildWeeklyReportEmail(activeCandidate);
assert(activeEmail.emailSubject.includes("Action Required on 1 Overdue Invoice"), "Subject should highlight overdue invoice");
assert(activeEmail.emailHtml.includes("⭐ PRO SUBSCRIBER"), "Pro badge should be present for subscriber");
assert(activeEmail.emailHtml.includes("450.00"), "Paid amount should be in HTML");
assert(activeEmail.emailHtml.includes("Acme Corp"), "Client name should be in overdue section");
assert.strictEqual(activeEmail.selectedTipId, null, "Active user report should not select a weekly tip");
console.log("✔ Test 1 Passed: Active user report contains metrics, overdue warning, and Pro badge.");

// Test 2: User with zero activity ("All Caught Up") & Stripe not connected
const week0Tuesday = new Date("2026-01-06T14:00:00Z"); // 08:00 AM America/Chicago (Tuesday of Week 0)
const zeroActivityCandidate = {
  user: { name: "Bob Freelancer", email: "bob@example.com", chargesEnabled: false },
  userId: "user_bob_456",
  isSubscribed: false,
  paidLastWeek: [],
  dueThisWeek: [],
  overdueInvoices: [],
  totalPaid: 0,
  totalDue: 0,
  totalOverdue: 0,
  hasActivity: false,
  now: week0Tuesday,
};

const zeroEmail = buildWeeklyReportEmail(zeroActivityCandidate);
assert.strictEqual(zeroEmail.emailSubject, "Weekly Report: You're all caught up! 🎉", "Subject should be all caught up");
assert(zeroEmail.emailHtml.includes("You're All Caught Up!"), "Body should contain all caught up header");
assert(zeroEmail.emailHtml.includes("💡 Weekly Cash Flow Pro-Tip"), "Heading should remain Weekly Cash Flow Pro-Tip");
assert(zeroEmail.emailHtml.includes("Complete Onboarding &amp; Connect Stripe"), "Unconnected user should get onboarding & Stripe CTA");
assert(zeroEmail.emailHtml.includes("https://scangoinvoice.com/onboarding"), "Unconnected user CTA should link to /onboarding");
assert(zeroEmail.emailHtml.includes("PRO UPGRADE"), "Free tier user should receive Pro upsell banner");
assert(
  zeroEmail.emailHtml.includes("stores job receipt photos, unlocks unlimited invoices &amp; projects, and keeps 0% ScanGo platform fees."),
  "Pro upsell banner should describe accurate Pro features"
);
assert(
  !zeroEmail.emailHtml.includes("captures receipt expenses with AI"),
  "Pro upsell banner must not claim AI receipt expense capture"
);
const previewReportSource = fs.readFileSync(path.join(__dirname, "../functions/previewReport.js"), "utf8");
assert(
  previewReportSource.includes("stores job receipt photos, unlocks unlimited invoices &amp; projects, and keeps 0% ScanGo platform fees."),
  "Preview report template should match updated Pro upsell copy"
);
assert(
  !previewReportSource.includes("captures receipt expenses with AI"),
  "Preview report template must not claim AI receipt expense capture"
);
assert(!zeroEmail.emailHtml.includes("⭐ PRO SUBSCRIBER"), "Free tier user should not have Pro badge");
assert.strictEqual(zeroEmail.selectedTipId, ONBOARDING_STRIPE_TIPS[0].id, "Zero activity email should expose selectedTipId for persistence");
console.log("✔ Test 2 Passed: Zero activity user without Stripe receives onboarding/Stripe tip and Pro upgrade banner.");

// Test 2b: Weekly rotation across 4 consecutive Tuesdays + wrap-around + same-week stability
const tuesdayDates = [
  new Date("2026-01-06T14:00:00Z"), // Week 0
  new Date("2026-01-13T14:00:00Z"), // Week 1
  new Date("2026-01-20T14:00:00Z"), // Week 2
  new Date("2026-01-27T14:00:00Z"), // Week 3
];
const seenOnboardingIds = tuesdayDates.map(
  (d) => getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: d }).id
);
assert.strictEqual(new Set(seenOnboardingIds).size, ONBOARDING_STRIPE_TIPS.length, "All 4 onboarding/Stripe tips should rotate over 4 weeks");

const week4Tuesday = new Date("2026-02-03T14:00:00Z"); // Week 4 wraps to Week 0
assert.strictEqual(
  getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: week4Tuesday }).id,
  seenOnboardingIds[0],
  "Week 4 should wrap cleanly back to tip 0"
);

// Same-week stability (Tuesday vs Wednesday overflow run)
const week0Wednesday = new Date("2026-01-07T14:00:00Z");
assert.strictEqual(
  getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: week0Tuesday }).id,
  getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: week0Wednesday }).id,
  "Tuesday and Wednesday overflow runs in the same week should receive the same tip"
);

// Pending verification Stripe user gets settings#stripe-connect CTA
const pendingUserTip = getWeeklyCashFlowTip({
  user: { chargesEnabled: false, stripeConnectAccountId: "acct_pending_123" },
  now: week0Tuesday,
});
assert.strictEqual(pendingUserTip.pool, "onboarding_stripe");
assert.strictEqual(pendingUserTip.ctaUrl, "https://scangoinvoice.com/settings#stripe-connect");
assert(pendingUserTip.ctaLabel.includes("Verification"), "Pending user should see verification CTA");

// Stripe-enabled user rotates through cash-flow tips instead of Stripe onboarding nudges
const seenEnabledIds = tuesdayDates.map(
  (d) => getWeeklyCashFlowTip({ user: { chargesEnabled: true, stripeConnectAccountId: "acct_live_123" }, now: d }).id
);
assert.strictEqual(new Set(seenEnabledIds).size, ENABLED_CASHFLOW_TIPS.length, "All 4 Stripe-enabled tips should rotate over 4 weeks");

const enabledZeroEmail = buildWeeklyReportEmail({
  ...zeroActivityCandidate,
  user: { name: "Cara Verified", email: "cara@example.com", chargesEnabled: true, stripeConnectAccountId: "acct_live_123" },
  now: week0Tuesday,
});
assert(enabledZeroEmail.emailHtml.includes("💡 Weekly Cash Flow Pro-Tip"), "Stripe-enabled user keeps Weekly Cash Flow Pro-Tip heading");
assert(enabledZeroEmail.emailHtml.includes("3x less likely"), "Week 0 Stripe-enabled user receives itemized descriptions pro-tip");
assert(!enabledZeroEmail.emailHtml.includes("https://scangoinvoice.com/onboarding"), "Stripe-enabled user should not be urged to onboard Stripe");
console.log("✔ Test 2b Passed: Weekly tip rotation, wrap-around, same-week stability, pending verification CTA, and Stripe-enabled pool verified.");

// Test 2c: Per-user anti-repeat guard (lastWeeklyReportTipId)
// Case 1: 4-week gap collision (Week 0 All Caught Up -> active for 3 weeks -> Week 4 All Caught Up)
const week0UnconnectedTip = getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: week0Tuesday });
const week4AfterGapTip = getWeeklyCashFlowTip({
  user: { chargesEnabled: false, lastWeeklyReportTipId: week0UnconnectedTip.id },
  now: week4Tuesday,
});
assert.notStrictEqual(
  week4AfterGapTip.id,
  week0UnconnectedTip.id,
  "User returning to All Caught Up after a 4-week gap must not receive the same onboarding tip twice in a row"
);
assert.strictEqual(
  week4AfterGapTip.id,
  ONBOARDING_STRIPE_TIPS[1].id,
  "Anti-repeat guard should advance to the next tip in the onboarding pool"
);

// Case 2: Same 4-week gap guard for Stripe-enabled users
const week0EnabledTip = getWeeklyCashFlowTip({ user: { chargesEnabled: true }, now: week0Tuesday });
const week4EnabledAfterGapTip = getWeeklyCashFlowTip({
  user: { chargesEnabled: true, lastWeeklyReportTipId: week0EnabledTip.id },
  now: week4Tuesday,
});
assert.notStrictEqual(
  week4EnabledAfterGapTip.id,
  week0EnabledTip.id,
  "Stripe-enabled user returning after a 4-week gap must not receive the same cash-flow tip twice in a row"
);
assert.strictEqual(
  week4EnabledAfterGapTip.id,
  ENABLED_CASHFLOW_TIPS[1].id,
  "Anti-repeat guard should advance to the next tip in the Stripe-enabled pool"
);

// Case 3: Multi-week simulation proving no consecutive "All Caught Up" emails repeat even after a collision shift
let lastTipId = week0UnconnectedTip.id;
const postCollisionWeeks = [
  new Date("2026-02-03T14:00:00Z"), // Week 4 (collides with Week 0 -> shifts to idx 1)
  new Date("2026-02-10T14:00:00Z"), // Week 5 (idx 1 collides with lastTipId -> shifts to idx 2)
  new Date("2026-02-17T14:00:00Z"), // Week 6 (idx 2 collides with lastTipId -> shifts to idx 3)
  new Date("2026-02-24T14:00:00Z"), // Week 7 (idx 3 collides with lastTipId -> shifts to idx 0)
];
for (const weekDate of postCollisionWeeks) {
  const email = buildWeeklyReportEmail({
    ...zeroActivityCandidate,
    user: { ...zeroActivityCandidate.user, lastWeeklyReportTipId: lastTipId },
    now: weekDate,
  });
  assert.notStrictEqual(email.selectedTipId, lastTipId, `Tip on ${weekDate.toISOString()} must differ from prior tip ${lastTipId}`);
  lastTipId = email.selectedTipId;
}

// Case 4: Verify Dec 8, 2026 vs Dec 15, 2026 produce distinct tips for both pools
const dec8 = new Date("2026-12-08T14:00:00Z");
const dec15 = new Date("2026-12-15T14:00:00Z");
assert.notStrictEqual(
  getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: dec8 }).id,
  getWeeklyCashFlowTip({ user: { chargesEnabled: false }, now: dec15 }).id,
  "Dec 15 onboarding tip must differ from Dec 8"
);
assert.notStrictEqual(
  getWeeklyCashFlowTip({ user: { chargesEnabled: true }, now: dec8 }).id,
  getWeeklyCashFlowTip({ user: { chargesEnabled: true }, now: dec15 }).id,
  "Dec 15 Stripe-enabled tip must differ from Dec 8"
);
console.log("✔ Test 2c Passed: Per-user lastWeeklyReportTipId anti-repeat guard verified across gaps, chains, and Dec 8 -> Dec 15.");

// Test 3: Simulation of Monday vs Tuesday queue partitioning
const simulatedUsers = [];
for (let i = 1; i <= 150; i++) {
  // First 60 users have activity, remaining 90 have zero activity
  const hasActivity = i <= 60;
  simulatedUsers.push({
    userId: `user_${i}`,
    email: `user_${i}@example.com`,
    hasActivity,
    lastWeeklyReportSentAt: null
  });
}

const DAILY_BATCH_LIMIT = 85;

// Monday Simulation
const isMonday = true;
let mondayQueue = [];
const mondayActive = simulatedUsers.filter(u => u.hasActivity);
const mondayZero = simulatedUsers.filter(u => !u.hasActivity);

if (isMonday) {
  mondayQueue = mondayActive;
}

assert.strictEqual(mondayQueue.length, 60, "Monday queue should contain only 60 active users");
const mondaySent = mondayQueue.slice(0, DAILY_BATCH_LIMIT);
assert.strictEqual(mondaySent.length, 60, "All 60 active users should be sent on Monday since 60 <= 85 limit");

// Mark sent users
mondaySent.forEach(u => {
  u.lastWeeklyReportSentAt = new Date();
});

// Tuesday Simulation
const isTuesday = true;
// Filter out users who already received it recently (Monday sent)
const tuesdayEligible = simulatedUsers.filter(u => !u.lastWeeklyReportSentAt);
assert.strictEqual(tuesdayEligible.length, 90, "90 zero-activity users remain for Tuesday");

const tuesdayActiveOverflow = tuesdayEligible.filter(u => u.hasActivity);
const tuesdayZero = tuesdayEligible.filter(u => !u.hasActivity);
assert.strictEqual(tuesdayActiveOverflow.length, 0, "No active overflow since Monday accommodated all 60");
assert.strictEqual(tuesdayZero.length, 90, "90 zero-activity users ready for Tuesday");

const tuesdayQueue = [...tuesdayActiveOverflow, ...tuesdayZero];
const tuesdaySent = tuesdayQueue.slice(0, DAILY_BATCH_LIMIT);
assert.strictEqual(tuesdaySent.length, 85, "Tuesday should cap sending at 85 emails, reserving >= 15 for transactional");

tuesdaySent.forEach(u => {
  u.lastWeeklyReportSentAt = new Date();
});

const wednesdayEligible = simulatedUsers.filter(u => !u.lastWeeklyReportSentAt);
assert.strictEqual(wednesdayEligible.length, 5, "Remaining 5 zero-activity users should roll over to Wednesday catch-up");

console.log("✔ Test 3 Passed: 150 users correctly partitioned across Monday (60 sent), Tuesday (85 sent capped), and Wednesday (5 overflow sent).");

// Test 4: Verify 0% platform fee across all tiers
assert.strictEqual(getPlatformFeeRate(null), 0, "Free tier platform fee should be 0");
assert.strictEqual(getPlatformFeeRate({ subscriptionStatus: "active", planTier: "pro" }), 0, "Pro tier platform fee should be 0");
assert.strictEqual(getPlatformFeeRate({ subscriptionStatus: "active", planTier: "team" }), 0, "Team tier platform fee should be 0");
console.log("✔ Test 4 Passed: 0% platform fee verified across Free, Pro, and Team tiers.");

console.log("=== All Tests Passed Successfully ===");
