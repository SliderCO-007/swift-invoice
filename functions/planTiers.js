const { defineString } = require("firebase-functions/params");

const stripePriceProMonthly = defineString("STRIPE_PRICE_PRO_MONTHLY", { default: "" });
const stripePriceProYearly = defineString("STRIPE_PRICE_PRO_YEARLY", { default: "" });
const stripePriceTeamMonthly = defineString("STRIPE_PRICE_TEAM_MONTHLY", { default: "" });
const stripePriceTeamYearly = defineString("STRIPE_PRICE_TEAM_YEARLY", { default: "" });

/**
 * Single source of truth for subscription tier limits and platform fees.
 * Legacy subscribers with subscriptionStatus === 'active' and no planTier default to 'pro'.
 */
const PLAN_TIERS = {
  free: {
    id: "free",
    label: "Free",
    feeRate: 0.005, // 0.50%
    maxInvitedSeats: 0, // 1 seat total (owner only)
    maxActiveProjects: 1,
    receiptPhotosEnabled: false,
    automatedRemindersEnabled: false,
  },
  pro: {
    id: "pro",
    label: "Pro",
    feeRate: 0.0025, // 0.25%
    maxInvitedSeats: 1, // Up to 2 seats total (owner + 1 member)
    maxActiveProjects: Infinity,
    receiptPhotosEnabled: true,
    automatedRemindersEnabled: true,
  },
  team: {
    id: "team",
    label: "Team",
    feeRate: 0.002, // 0.20%
    maxInvitedSeats: Infinity, // Unlimited crew seats
    maxActiveProjects: Infinity,
    receiptPhotosEnabled: true,
    automatedRemindersEnabled: true,
  },
};

/**
 * Safely returns the configured Stripe Price ID mapping from Cloud Functions params.
 */
function getConfiguredPriceIds() {
  return {
    pro_monthly: (stripePriceProMonthly.value() || "").trim(),
    pro_yearly: (stripePriceProYearly.value() || "").trim(),
    team_monthly: (stripePriceTeamMonthly.value() || "").trim(),
    team_yearly: (stripePriceTeamYearly.value() || "").trim(),
  };
}

/**
 * Resolves { planTier, billingCycle } from a Stripe Price ID when configured on the backend.
 * Returns null if the priceId does not match a configured environment Price ID.
 */
function resolvePlanFromPriceId(priceId) {
  if (!priceId) return null;
  const configured = getConfiguredPriceIds();

  if (configured.pro_monthly && priceId === configured.pro_monthly) {
    return { planTier: "pro", billingCycle: "monthly" };
  }
  if (configured.pro_yearly && priceId === configured.pro_yearly) {
    return { planTier: "pro", billingCycle: "yearly" };
  }
  if (configured.team_monthly && priceId === configured.team_monthly) {
    return { planTier: "team", billingCycle: "monthly" };
  }
  if (configured.team_yearly && priceId === configured.team_yearly) {
    return { planTier: "team", billingCycle: "yearly" };
  }
  return null;
}

/**
 * Resolves a user's active plan tier from their Firestore user document.
 * Legacy active subscribers without a planTier field default to 'pro'.
 */
function resolvePlanTier(userData) {
  if (!userData || userData.subscriptionStatus !== "active") {
    return "free";
  }
  if (userData.planTier === "team") {
    return "team";
  }
  return "pro";
}

/**
 * Returns the full tier config object for a user document.
 */
function getTierConfig(userData) {
  const tier = resolvePlanTier(userData);
  return PLAN_TIERS[tier] || PLAN_TIERS.free;
}

/**
 * Returns the Stripe Connect application fee rate (decimal) for a user document.
 * Free: 0.50% (0.005), Pro: 0.25% (0.0025), Team: 0.20% (0.002)
 */
function getPlatformFeeRate(userData) {
  return getTierConfig(userData).feeRate;
}

module.exports = {
  PLAN_TIERS,
  getConfiguredPriceIds,
  resolvePlanFromPriceId,
  resolvePlanTier,
  getTierConfig,
  getPlatformFeeRate,
};
