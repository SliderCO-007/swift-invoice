const ROTATION_TIMEZONE = "America/Chicago";
// Fixed Monday anchor (2026-01-05 is a Monday) so Mon/Tue/Wed dispatch runs share one weekly slot
const EPOCH_MONDAY_UTC_MS = Date.UTC(2026, 0, 5);
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

const ONBOARDING_STRIPE_TIPS = [
  {
    id: "onboarding-qr-faster-payouts",
    bodyHtml:
      "Invoices with an enabled <strong>Scan-to-Pay QR code</strong> get paid up to <strong>3x faster</strong>. Finish your quick 2-minute onboarding and connect your Stripe payment account so clients can pay instantly by card, Apple Pay, Google Pay, or ACH&mdash;right from your invoice.",
    ctaLabel: "Complete Onboarding &amp; Connect Stripe",
    ctaUrl: "https://scangoinvoice.com/onboarding",
    pendingCtaLabel: "Finish Stripe Verification",
    pendingCtaUrl: "https://scangoinvoice.com/settings#stripe-connect",
  },
  {
    id: "onboarding-show-qr-terminal",
    bodyHtml:
      "Turn your phone into a mobile payment terminal&mdash;no card reader required. Once you register and enable your <strong>Stripe payment account</strong>, you can tap <strong>Show QR to Pay</strong> on any invoice to collect on-site payments in seconds.",
    ctaLabel: "Enable Your Stripe Account",
    ctaUrl: "https://scangoinvoice.com/settings#stripe-connect",
    pendingCtaLabel: "Resume Stripe Onboarding",
    pendingCtaUrl: "https://scangoinvoice.com/settings#stripe-connect",
  },
  {
    id: "onboarding-online-checkout-payouts",
    bodyHtml:
      "Stop waiting on paper checks or manual bank transfers. Registering your <strong>Stripe Express account</strong> takes about 2 minutes and unlocks instant online checkout links plus direct payouts straight to your bank account.",
    ctaLabel: "Set Up Stripe Payments",
    ctaUrl: "https://scangoinvoice.com/onboarding",
    pendingCtaLabel: "Complete Your Stripe Setup",
    pendingCtaUrl: "https://scangoinvoice.com/settings#stripe-connect",
  },
  {
    id: "onboarding-profile-and-trust",
    bodyHtml:
      "Clients pay faster when your invoices look polished and effortless to settle. Finish your <strong>business onboarding</strong> and activate your <strong>Stripe payment account</strong> to add your logo, brand color, and verified Scan-to-Pay checkout to every invoice.",
    ctaLabel: "Finish Onboarding Setup",
    ctaUrl: "https://scangoinvoice.com/onboarding",
    pendingCtaLabel: "Verify Your Stripe Account",
    pendingCtaUrl: "https://scangoinvoice.com/settings#stripe-connect",
  },
];

const ENABLED_CASHFLOW_TIPS = [
  {
    id: "cashflow-itemized-descriptions",
    bodyHtml:
      "Invoices with clear, itemized line descriptions are <strong>3x less likely</strong> to be delayed by client questions. Adding brief project details and due dates upfront helps clients approve and pay faster!",
  },
  {
    id: "cashflow-voice-invoice",
    bodyHtml:
      "Finished a job on site? Use <strong>AI Voice-to-Invoice</strong> to speak your client name, line items, and totals&mdash;and build a ready-to-pay invoice in seconds before you even leave the driveway.",
    ctaLabel: "Try Voice Invoice",
    ctaUrl: "https://scangoinvoice.com/invoice/new?voice=true",
  },
  {
    id: "cashflow-show-qr-in-person",
    bodyHtml:
      "Your Stripe payment account is active! Tap <strong>Show QR to Pay</strong> on any unpaid invoice to turn your phone into a full-screen checkout terminal so clients can scan and pay with Apple Pay, Google Pay, or card on the spot.",
    ctaLabel: "View Your Invoices",
    ctaUrl: "https://scangoinvoice.com/invoices",
  },
  {
    id: "cashflow-projects-tracking",
    bodyHtml:
      "Small unbilled extras add up fast. Log billable hours and snap receipt photos inside <strong>Projects</strong> throughout the week, then convert everything into a polished invoice in one click.",
    ctaLabel: "Open Projects",
    ctaUrl: "https://scangoinvoice.com/projects",
  },
];

/**
 * Returns the Monday-anchored week index in the target timezone so Mon/Tue/Wed runs
 * deliver the same tip within a given week and advance automatically each Monday.
 */
const getRotationWeekIndex = (date = new Date(), timeZone = ROTATION_TIMEZONE) => {
  const validDate = date instanceof Date && !isNaN(date.getTime()) ? date : new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(validDate);

  const year = Number(parts.find((p) => p.type === "year").value);
  const month = Number(parts.find((p) => p.type === "month").value);
  const day = Number(parts.find((p) => p.type === "day").value);

  const localDayUtcMs = Date.UTC(year, month - 1, day);
  return Math.floor((localDayUtcMs - EPOCH_MONDAY_UTC_MS) / MS_PER_WEEK);
};

/**
 * Selects the appropriate weekly "All Caught Up" tip for a user based on whether
 * their Stripe payment account is enabled, rotating automatically each week.
 * Guards against back-to-back repeats using user.lastWeeklyReportTipId.
 */
const getWeeklyCashFlowTip = ({ user = {}, now = new Date() } = {}) => {
  const isStripeEnabled = user?.chargesEnabled === true;
  const isStripePending = !isStripeEnabled && Boolean(user?.stripeConnectAccountId);
  const pool = isStripeEnabled ? ENABLED_CASHFLOW_TIPS : ONBOARDING_STRIPE_TIPS;

  const weekIndex = getRotationWeekIndex(now);
  let tipIndex = ((weekIndex % pool.length) + pool.length) % pool.length;
  let selected = pool[tipIndex];

  const lastTipId = typeof user?.lastWeeklyReportTipId === "string"
    ? user.lastWeeklyReportTipId.trim()
    : "";
  if (lastTipId && pool.length > 1 && selected.id === lastTipId) {
    tipIndex = (tipIndex + 1) % pool.length;
    selected = pool[tipIndex];
  }

  return {
    id: selected.id,
    pool: isStripeEnabled ? "stripe_enabled" : "onboarding_stripe",
    weekIndex,
    tipIndex,
    heading: "💡 Weekly Cash Flow Pro-Tip",
    bodyHtml: selected.bodyHtml,
    ctaLabel: isStripePending && selected.pendingCtaLabel ? selected.pendingCtaLabel : (selected.ctaLabel || null),
    ctaUrl: isStripePending && selected.pendingCtaUrl ? selected.pendingCtaUrl : (selected.ctaUrl || null),
  };
};

/**
 * Renders the styled "Weekly Cash Flow Pro-Tip" callout block for "All Caught Up" emails.
 */
const renderWeeklyCashFlowTipHtml = ({ user = {}, now = new Date(), tip = null } = {}) => {
  const resolvedTip = tip || getWeeklyCashFlowTip({ user, now });
  const ctaHtml = resolvedTip.ctaUrl && resolvedTip.ctaLabel
    ? `
          <p style="margin: 12px 0 0 0;">
            <a href="${resolvedTip.ctaUrl}" style="color: #60a5fa; font-size: 13.5px; font-weight: 600; text-decoration: none;">${resolvedTip.ctaLabel} &rarr;</a>
          </p>`
    : "";

  return `
        <div style="background: rgba(96, 165, 250, 0.08); border: 1px solid rgba(96, 165, 250, 0.2); border-radius: 8px; padding: 18px; text-align: left; margin: 16px 0 24px 0;">
          <p style="color: #60a5fa; font-size: 12px; font-weight: 700; margin: 0 0 6px 0; text-transform: uppercase; letter-spacing: 0.5px;">${resolvedTip.heading}</p>
          <p style="color: #e2e8f0; font-size: 14px; line-height: 1.6; margin: 0;">
            ${resolvedTip.bodyHtml}
          </p>${ctaHtml}
        </div>`;
};

module.exports = {
  ONBOARDING_STRIPE_TIPS,
  ENABLED_CASHFLOW_TIPS,
  getRotationWeekIndex,
  getWeeklyCashFlowTip,
  renderWeeklyCashFlowTipHtml,
};
