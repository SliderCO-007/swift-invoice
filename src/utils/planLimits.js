/**
 * Shared frontend subscription tier config, limits, and Stripe Price ID helpers.
 * Mirrors functions/planTiers.js on the backend.
 */

export const PLAN_CONFIG = {
  free: {
    id: 'free',
    label: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    platformFeeRate: 0.005,
    platformFeeLabel: '0.50%',
    maxMonthlyInvoices: 3,
    maxActiveProjects: 1,
    totalSeats: 1,
    maxInvitedMembers: 0, // Owner only
    receiptPhotos: false,
    automatedReminders: false,
  },
  pro: {
    id: 'pro',
    label: 'Pro',
    monthlyPrice: 12,
    yearlyPrice: 120,
    platformFeeRate: 0.0025,
    platformFeeLabel: '0.25%',
    maxMonthlyInvoices: Infinity,
    maxActiveProjects: Infinity,
    totalSeats: 2,
    maxInvitedMembers: 1, // Owner + 1 member
    receiptPhotos: true,
    automatedReminders: true,
  },
  team: {
    id: 'team',
    label: 'Team',
    monthlyPrice: 29,
    yearlyPrice: 290,
    platformFeeRate: 0.002,
    platformFeeLabel: '0.20%',
    maxMonthlyInvoices: Infinity,
    maxActiveProjects: Infinity,
    totalSeats: Infinity,
    maxInvitedMembers: Infinity, // Unlimited crew seats
    receiptPhotos: true,
    automatedReminders: true,
  },
};

/**
 * Resolves the active plan tier ('free' | 'pro' | 'team') from a user profile.
 * Legacy subscribers with subscriptionStatus === 'active' and no planTier default to 'pro'.
 */
export function getPlanTier(profile) {
  if (!profile || profile.subscriptionStatus !== 'active') {
    return 'free';
  }
  if (profile.planTier === 'team') {
    return 'team';
  }
  return 'pro';
}

export function getPlanConfig(profile) {
  return PLAN_CONFIG[getPlanTier(profile)] || PLAN_CONFIG.free;
}

export function isPaidPlan(profile) {
  const tier = getPlanTier(profile);
  return tier === 'pro' || tier === 'team';
}

export function isTeamPlan(profile) {
  return getPlanTier(profile) === 'team';
}

/**
 * Invited crew members inherit paid workspace capabilities (receipt photo upload)
 * because Free workspaces are owner-only (0 invited members).
 */
export function canUploadReceiptPhotos(profile) {
  if (!profile) return false;
  if (profile.role === 'member') return true;
  return getPlanConfig(profile).receiptPhotos;
}

export function getMaxInvitedMembers(profile) {
  return getPlanConfig(profile).maxInvitedMembers;
}

export function getMaxActiveProjects(profile) {
  return getPlanConfig(profile).maxActiveProjects;
}

/**
 * Reads Stripe Price IDs from Vite environment variables.
 * Set these in .env / .env.production before deploying Stripe Checkout.
 */
export const STRIPE_PRICE_IDS = {
  pro_monthly: (import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY || '').trim(),
  pro_yearly: (import.meta.env.VITE_STRIPE_PRICE_PRO_YEARLY || '').trim(),
  team_monthly: (import.meta.env.VITE_STRIPE_PRICE_TEAM_MONTHLY || '').trim(),
  team_yearly: (import.meta.env.VITE_STRIPE_PRICE_TEAM_YEARLY || '').trim(),
};

export function getStripePriceId(planTier, billingCycle) {
  const key = `${planTier}_${billingCycle}`;
  return STRIPE_PRICE_IDS[key] || '';
}
