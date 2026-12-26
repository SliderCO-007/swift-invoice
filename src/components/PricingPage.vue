<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { currentUser, userProfile } from '../composables/useAuth';
import { useMeta } from '../composables/useMeta';
import useStripe from '../composables/useStripe';
import { getPlanTier, getStripePriceId } from '../utils/planLimits';
import StripeTrustBadge from './StripeTrustBadge.vue';
import TrustpilotWidget from './TrustpilotWidget.vue';

const router = useRouter();
const route = useRoute();
const user = currentUser;

const { createCheckoutSession, loading, error } = useStripe();

const billingCycle = ref('yearly'); // 'monthly' | 'yearly'
const selectedPlanKey = ref(null);

const currentTier = computed(() => (user.value ? getPlanTier(userProfile.value) : null));
const isYearly = computed(() => billingCycle.value === 'yearly');

useMeta(
  'ScanGo Invoice | Pricing for Field Pros & Crews',
  'Simple invoicing and job-site payment pricing for contractors, trades, and growing crews with 0% ScanGo platform fees. Start Free ($0, 3 invoices/mo), upgrade to Pro ($12/mo or $120/yr, up to 2 seats), or scale with Team ($29/mo or $290/yr, unlimited crew seats).',
);

const faqs = [
  {
    q: 'Does ScanGo charge a platform fee on online Stripe payments?',
    a: 'No — ScanGo charges 0% platform fees on every plan (Free, Pro, and Team). When clients pay online via Credit Card, Apple Pay, Google Pay, or ACH, you only pay Stripe’s standard processing rate (typically 2.9% + 30¢ for cards, or 0.8% capped at $5 for ACH) — lower than Square (3.3% + 30¢ cards, 1% uncapped ACH) and Wave (2.9% + 60¢ cards, 1% ACH). Invoices marked paid by cash or check always have $0 fees, and payouts deposit directly from Stripe to your bank account.',
  },
  {
    q: 'When does upgrading to Pro or Team pay for itself?',
    a: 'Free includes 3 invoices/month with 0% ScanGo platform fees so you can test ScanGo on live jobs with zero risk. Once you bill 4+ jobs a month, need receipt photo capture so material expenses never get lost, or want automated payment reminders collecting overdue balances for you, Pro ($12/mo or $10/mo yearly) pays for itself on a single recovered receipt or avoided late invoice. For growing crews, Team ($29/mo) gives unlimited crew seats with zero per-user fees — replacing $100+/month per-seat field software.',
  },
  {
    q: 'Do my crew members see my company revenue or invoices?',
    a: 'No. Invited crew members only see the specific projects you assign to them so they can log job hours and snap material receipt photos from the field. All invoicing, revenue reports, customer balances, and Stripe payouts remain strictly Owner-only.',
  },
  {
    q: 'What happens if I hit 3 invoices on Free, or want to switch/cancel?',
    a: 'Your 3 free invoices reset automatically on the 1st of every month, and you never lose access to existing invoices, clients, or payments. Paid plans have zero lock-in — you can upgrade, switch tiers, or cancel anytime and keep all your records and PDFs.',
  },
];

const handleSubscribe = async (planTier, cycleOverride = null) => {
  const cycle = cycleOverride || billingCycle.value;
  const planKey = `${planTier}_${cycle}`;
  error.value = null;
  selectedPlanKey.value = planKey;

  if (!user.value) {
    router.push({ path: '/register', query: { redirect: `/pricing?plan=${planKey}` } });
    return;
  }

  const priceId = getStripePriceId(planTier, cycle);
  if (!priceId) {
    error.value = `Checkout for ${planTier.toUpperCase()} (${cycle}) is not configured yet. Please set VITE_STRIPE_PRICE_${planTier.toUpperCase()}_${cycle.toUpperCase()} in your environment configuration.`;
    selectedPlanKey.value = null;
    return;
  }

  try {
    const successUrl = `${window.location.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${window.location.origin}/payment-cancel`;

    await createCheckoutSession({
      priceId,
      planTier,
      billingCycle: cycle,
      successUrl,
      cancelUrl,
    });
  } catch (err) {
    console.error('Subscription error:', err);
    error.value = err.message || 'An unexpected error occurred. Please try again.';
  } finally {
    selectedPlanKey.value = null;
  }
};

// Support deep links like /pricing?plan=pro_yearly, team_monthly, plus legacy monthly/yearly
onMounted(() => {
  const rawPlan = route.query.plan;
  if (!rawPlan) return;

  const legacyMap = {
    monthly: { tier: 'pro', cycle: 'monthly' },
    yearly: { tier: 'pro', cycle: 'yearly' },
    pro_monthly: { tier: 'pro', cycle: 'monthly' },
    pro_yearly: { tier: 'pro', cycle: 'yearly' },
    team_monthly: { tier: 'team', cycle: 'monthly' },
    team_yearly: { tier: 'team', cycle: 'yearly' },
  };

  const target = legacyMap[String(rawPlan).toLowerCase()];
  if (!target) return;

  billingCycle.value = target.cycle;
  if (user.value) {
    handleSubscribe(target.tier, target.cycle);
  }
});
</script>

<template>
  <div class="pricing-page">
    <v-container class="px-4 py-4 px-md-8 py-md-8">
      <!-- ── HERO HEADER ─────────────────────────────────────────── -->
      <v-responsive max-width="820" class="mx-auto text-center">
        <div class="hero-eyebrow mb-3">
          <v-icon size="15" color="#2dd4bf" class="mr-1">mdi-lightning-bolt</v-icon>
          <span>Built for Contractors, Trades &amp; Local Service Pros</span>
        </div>
        <h1 class="text-h4 text-sm-h3 text-md-h2 font-weight-bold mb-3 mt-1">
          Simple Pricing for Field Pros &amp; Growing Crews
        </h1>
        <p class="text-body-1 text-medium-emphasis mb-6 mx-auto" style="max-width: 640px;">
          Invoice from the truck in under 60 seconds, keep 0% ScanGo platform fees on every plan, and never pay per-seat crew taxes.
        </p>

        <!-- Monthly / Yearly Billing Toggle -->
        <div class="billing-toggle-wrap mb-7">
          <div class="billing-toggle" role="group" aria-label="Billing period">
            <button
              type="button"
              class="toggle-option"
              :class="{ active: !isYearly }"
              @click="billingCycle = 'monthly'"
            >
              Monthly
            </button>
            <button
              type="button"
              class="toggle-option"
              :class="{ active: isYearly }"
              @click="billingCycle = 'yearly'"
            >
              <span>Yearly</span>
              <span class="save-pill">2 Months Free</span>
            </button>
          </div>
        </div>

        <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          class="mb-8 text-left"
          closable
          @click:close="error = null"
        >
          {{ error }}
        </v-alert>
      </v-responsive>

      <!-- ── 3-TIER PRICING GRID ─────────────────────────────────── -->
      <v-row justify="center" align="stretch" class="pricing-grid">

        <!-- ── TIER 1: FREE ──────────────────────────────────────── -->
        <v-col cols="12" md="4">
          <v-card class="pricing-card d-flex flex-column h-100" outlined>
            <div class="plan-badge-row">
              <v-chip color="secondary" variant="tonal" label size="small" class="font-weight-bold">
                No Credit Card Required
              </v-chip>
            </div>
            <v-card-title class="plan-name text-center mt-2">Free</v-card-title>
            <v-card-subtitle class="plan-tagline text-center">
              Try ScanGo on your next 3 jobs
            </v-card-subtitle>

            <div class="plan-price text-center my-4">
              <span class="price-amount">$0</span>
              <span class="price-period">/month</span>
              <p class="price-note">Free forever &bull; 0% ScanGo platform fee</p>
            </div>

            <v-divider class="my-2 mx-2" style="border-color:rgba(255,255,255,0.08);" />

            <v-card-text class="flex-grow-1 pt-4 px-2">
              <div class="feature-item voice-feature-highlight">
                <v-icon size="18" color="#2dd4bf">mdi-microphone</v-icon>
                <span><strong>AI Voice-to-Invoice</strong> creation</span>
                <span class="voice-new-pill">NEW</span>
              </div>

              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>3 invoices / month</strong> (resets on the 1st)</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>1 active project</strong> with time &amp; 1-click invoice</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>1 seat</strong> (owner only)</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>0% ScanGo platform fee</strong> — standard Stripe rates only</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span>Stripe Connect (Cards, Apple/Google Pay, ACH capped at $5, QR)</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>Text-2-Pay SMS</strong> &amp; direct email delivery</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span>6 templates, custom logo &amp; PDF download</span>
              </div>
              <div class="feature-item">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span>Unlimited clients, saved items &amp; manual reminders</span>
              </div>

              <v-divider class="my-3" style="border-color:rgba(255,255,255,0.06);" />

              <div class="feature-item muted">
                <v-icon size="18" color="rgba(255,255,255,0.22)">mdi-close-circle</v-icon>
                <span>Automated payment reminders</span>
              </div>
              <div class="feature-item muted">
                <v-icon size="18" color="rgba(255,255,255,0.22)">mdi-close-circle</v-icon>
                <span>Receipt photo capture &amp; storage</span>
              </div>
            </v-card-text>

            <v-card-actions class="pa-2 pt-4">
              <v-btn
                v-if="currentTier === 'free'"
                block
                variant="tonal"
                color="secondary"
                size="large"
                disabled
              >
                Your Current Plan
              </v-btn>
              <v-btn
                v-else
                block
                variant="outlined"
                color="primary"
                size="large"
                to="/register"
              >
                Start Free — No Card Needed
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>

        <!-- ── TIER 2: PRO (FEATURED / RECOMMENDED) ──────────────── -->
        <v-col cols="12" md="4">
          <v-card class="pricing-card pricing-card-featured d-flex flex-column h-100" outlined>
            <div class="plan-badge-row">
              <v-chip color="amber-accent-3" class="text-slate-950 font-weight-bold" label size="small">
                <v-icon start size="14">mdi-crown</v-icon>
                Most Popular &bull; {{ isYearly ? 'Save $24/yr' : 'Solo Field Pro' }}
              </v-chip>
            </div>
            <v-card-title class="plan-name text-center mt-2">Pro</v-card-title>
            <v-card-subtitle class="plan-tagline text-center">
              Built for busy solo trades &amp; owner-operators
            </v-card-subtitle>

            <div class="plan-price text-center my-4">
              <template v-if="isYearly">
                <span class="price-amount">$120</span>
                <span class="price-period">/year</span>
                <p class="price-note text-amber-accent-2 font-weight-medium">
                  Just $10/mo &bull; Save $24/yr &bull; 0% platform fee
                </p>
              </template>
              <template v-else>
                <span class="price-amount">$12</span>
                <span class="price-period">/month</span>
                <p class="price-note text-amber-accent-2 font-weight-medium">
                  Unlimited billing &bull; 0% ScanGo platform fee
                </p>
              </template>
            </div>

            <v-divider class="my-2 mx-2" style="border-color:rgba(255,255,255,0.12);" />

            <v-card-text class="flex-grow-1 pt-4 px-2">
              <p class="delta-header">
                <v-icon size="16" color="#38bdf8" class="mr-1">mdi-plus-circle-outline</v-icon>
                Everything in Free, plus:
              </p>

              <div class="feature-item highlight-feature">
                <v-icon size="18" color="success">mdi-check-circle</v-icon>
                <span><strong>Unlimited invoices</strong> &amp; unlimited active projects</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="amber-accent-3">mdi-bell-ring-outline</v-icon>
                <span><strong>Automated payment reminders</strong> (3d before, due, 7d overdue)</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="teal-accent-3">mdi-camera-outline</v-icon>
                <span><strong>Receipt photo capture</strong> &amp; job expense storage</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="primary">mdi-account-multiple-outline</v-icon>
                <span><strong>Up to 2 seats</strong> (you + 1 helper or bookkeeper)</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="primary">mdi-chart-bar</v-icon>
                <span>Advanced weekly revenue/tax reports &amp; <strong>CSV export</strong></span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="success">mdi-headset</v-icon>
                <span>Priority email support</span>
              </div>
            </v-card-text>

            <v-card-actions class="pa-2 pt-4">
              <v-btn
                v-if="currentTier === 'pro'"
                block
                variant="tonal"
                color="primary"
                size="large"
                disabled
              >
                Your Current Plan
              </v-btn>
              <v-btn
                v-else
                block
                color="primary"
                variant="flat"
                size="large"
                class="font-weight-bold"
                :loading="loading && selectedPlanKey === `pro_${billingCycle}`"
                :disabled="loading"
                @click="handleSubscribe('pro')"
              >
                <v-icon start class="mr-1">mdi-flash</v-icon>
                {{ isYearly ? 'Start Pro — $120/yr' : 'Start Pro — $12/mo' }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>

        <!-- ── TIER 3: TEAM / CREW ───────────────────────────────── -->
        <v-col cols="12" md="4">
          <v-card class="pricing-card pricing-card-team d-flex flex-column h-100" outlined>
            <div class="plan-badge-row">
              <v-chip color="teal-accent-3" class="text-slate-950 font-weight-bold" label size="small">
                <v-icon start size="14">mdi-account-group</v-icon>
                Best for Crews &bull; {{ isYearly ? 'Save $58/yr' : 'Unlimited Seats' }}
              </v-chip>
            </div>
            <v-card-title class="plan-name text-center mt-2">Team</v-card-title>
            <v-card-subtitle class="plan-tagline text-center">
              Built for growing 2–10+ person field crews
            </v-card-subtitle>

            <div class="plan-price text-center my-4">
              <template v-if="isYearly">
                <span class="price-amount">$290</span>
                <span class="price-period">/year</span>
                <p class="price-note text-teal-accent-3 font-weight-medium">
                  $24.17/mo &bull; 0% platform fee + zero per-seat cost
                </p>
              </template>
              <template v-else>
                <span class="price-amount">$29</span>
                <span class="price-period">/month</span>
                <p class="price-note text-teal-accent-3 font-weight-medium">
                  Flat crew pricing &bull; 0% ScanGo platform fee
                </p>
              </template>
            </div>

            <v-divider class="my-2 mx-2" style="border-color:rgba(255,255,255,0.1);" />

            <v-card-text class="flex-grow-1 pt-4 px-2">
              <p class="delta-header team-delta-header">
                <v-icon size="16" color="#2dd4bf" class="mr-1">mdi-plus-circle-outline</v-icon>
                Everything in Pro, plus:
              </p>

              <div class="feature-item highlight-feature">
                <v-icon size="18" color="teal-accent-3">mdi-account-multiple-check</v-icon>
                <span><strong>Unlimited crew member seats</strong> (no per-user tax)</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="primary">mdi-clock-check-outline</v-icon>
                <span>Crew field hours &amp; receipt capture across active jobs</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="primary">mdi-shield-account-outline</v-icon>
                <span>Owner-only revenue privacy (crew sees assigned jobs only)</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="primary">mdi-file-delimited-outline</v-icon>
                <span>Team hours breakdown &amp; payroll-ready CSV exports</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="amber-accent-3">mdi-star-shooting-outline</v-icon>
                <span><strong>VIP Priority Support</strong> &amp; dedicated crew onboarding</span>
              </div>
              <div class="feature-item highlight-feature">
                <v-icon size="18" color="teal-accent-3">mdi-rocket-launch-outline</v-icon>
                <span>Early beta access &amp; annual price-lock guarantee</span>
              </div>
            </v-card-text>

            <v-card-actions class="pa-2 pt-4">
              <v-btn
                v-if="currentTier === 'team'"
                block
                variant="tonal"
                color="teal-accent-3"
                size="large"
                disabled
              >
                Your Current Plan
              </v-btn>
              <v-btn
                v-else
                block
                color="teal-accent-3"
                variant="flat"
                size="large"
                class="font-weight-bold text-slate-950"
                :loading="loading && selectedPlanKey === `team_${billingCycle}`"
                :disabled="loading"
                @click="handleSubscribe('team')"
              >
                <v-icon start class="mr-1">mdi-account-group</v-icon>
                {{ isYearly ? 'Start Team — $290/yr' : 'Start Team — $29/mo' }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>

      </v-row>

      <!-- ── TRUST & CREDIBILITY STRIP ───────────────────────────── -->
      <v-responsive max-width="960" class="mx-auto mt-10">
        <div class="trust-reassurance-pills mb-5">
          <span class="reassurance-pill">
            <v-icon size="16" color="#2dd4bf" class="mr-1">mdi-percent-outline</v-icon>
            0% ScanGo platform fees on every plan
          </span>
          <span class="reassurance-pill">
            <v-icon size="16" color="#34d399" class="mr-1">mdi-check-decagram</v-icon>
            Cancel anytime — zero lock-in
          </span>
          <span class="reassurance-pill">
            <v-icon size="16" color="#38bdf8" class="mr-1">mdi-cash-fast</v-icon>
            Direct Stripe payouts to your bank
          </span>
          <span class="reassurance-pill">
            <v-icon size="16" color="#fbbf24" class="mr-1">mdi-account-group-outline</v-icon>
            No per-seat charges on Team
          </span>
        </div>

        <StripeTrustBadge :show-microcopy="true" />

        <div class="trustpilot-bar mt-6">
          <TrustpilotWidget />
        </div>
      </v-responsive>

      <!-- ── OBJECTION-HANDLING FAQ ──────────────────────────────── -->
      <v-responsive max-width="820" class="mx-auto mt-12 mb-8">
        <div class="text-center mb-6">
          <h2 class="text-h5 text-sm-h4 font-weight-bold text-white mb-2">
            Pricing &amp; Fee Questions
          </h2>
          <p class="text-body-2 text-medium-emphasis">
            Straight answers on Stripe fees, crew seats, and switching plans.
          </p>
        </div>

        <v-expansion-panels variant="accordion" class="pricing-faq-panels">
          <v-expansion-panel
            v-for="(item, idx) in faqs"
            :key="idx"
            class="pricing-faq-panel"
          >
            <v-expansion-panel-title class="pricing-faq-question">
              {{ item.q }}
            </v-expansion-panel-title>
            <v-expansion-panel-text class="pricing-faq-answer">
              {{ item.a }}
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-responsive>
    </v-container>
  </div>
</template>

<style scoped>
.pricing-page {
  font-family: 'Poppins', sans-serif;
  background-color: #111d2f;
  color: #f1f5f9;
  min-height: 100vh;
  padding-top: 0.75rem;
}

.pricing-page .text-medium-emphasis {
  color: #94a3b8 !important;
}

/* Hero Eyebrow */
.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.9rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #cbd5e1;
  background: rgba(45, 212, 191, 0.08);
  border: 1px solid rgba(45, 212, 191, 0.28);
}

/* Billing Toggle */
.billing-toggle-wrap {
  display: flex;
  justify-content: center;
}

.billing-toggle {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 4px;
  gap: 4px;
}

.toggle-option {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-weight: 600;
  font-size: 0.9rem;
  padding: 0.5rem 1.15rem;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-option.active {
  background: linear-gradient(135deg, #2563eb, #0284c7);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
}

.save-pill {
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 2px 7px;
  border-radius: 999px;
  background: #fbbf24;
  color: #0f172a;
}

/* Cards */
.pricing-card {
  border-radius: 18px !important;
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.09) !important;
  backdrop-filter: blur(16px);
  color: #f1f5f9 !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22) !important;
  transition: transform 0.25s ease, box-shadow 0.25s ease !important;
  padding: 1.25rem;
}

.pricing-card:hover {
  transform: translateY(-4px) !important;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.38) !important;
}

.pricing-card-featured {
  background: linear-gradient(180deg, rgba(13, 71, 161, 0.22) 0%, rgba(255, 255, 255, 0.035) 100%) !important;
  border: 1.5px solid rgba(56, 189, 248, 0.5) !important;
  box-shadow: 0 20px 60px rgba(13, 71, 161, 0.32) !important;
}

.pricing-card-team {
  background: linear-gradient(180deg, rgba(13, 148, 136, 0.14) 0%, rgba(255, 255, 255, 0.03) 100%) !important;
  border: 1.5px solid rgba(45, 212, 191, 0.35) !important;
}

/* Plan Header */
.plan-badge-row {
  display: flex;
  justify-content: center;
  padding-top: 0.4rem;
}

.plan-name {
  font-size: 1.75rem !important;
  font-weight: 700 !important;
  color: #ffffff !important;
  justify-content: center;
}

.plan-tagline {
  font-size: 0.9rem !important;
  color: #94a3b8 !important;
  opacity: 1 !important;
  white-space: normal !important;
}

/* Price Display */
.plan-price {
  padding: 0.4rem 0;
}

.price-amount {
  font-size: 3rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1;
}

.price-period {
  font-size: 1.05rem;
  color: #94a3b8;
  margin-left: 0.25rem;
}

.price-note {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.65);
  margin: 0.45rem 0 0;
}

/* Feature List */
.delta-header {
  display: flex;
  align-items: center;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #38bdf8;
  margin: 0 0 0.75rem;
}

.team-delta-header {
  color: #2dd4bf;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.38rem 0;
  font-size: 0.9rem;
  line-height: 1.4;
  color: #e2e8f0;
}

.feature-item .v-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.feature-item.muted {
  color: rgba(255, 255, 255, 0.3);
  text-decoration: line-through;
  text-decoration-color: rgba(255, 255, 255, 0.14);
}

.feature-item.highlight-feature {
  color: #ffffff;
  font-weight: 500;
}

.feature-item.voice-feature-highlight {
  align-items: center;
  background: linear-gradient(135deg, rgba(45, 212, 191, 0.14), rgba(56, 189, 248, 0.12));
  border: 1px solid rgba(45, 212, 191, 0.4);
  border-radius: 10px;
  padding: 0.5rem 0.65rem;
  margin: 0 0 0.55rem;
  color: #ffffff;
  font-weight: 600;
}

.voice-new-pill {
  margin-left: auto;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #042f2e;
  background: linear-gradient(135deg, #2dd4bf, #38bdf8);
  padding: 2px 7px;
  border-radius: 999px;
  line-height: 1.3;
}

/* Trust Strip */
.trust-reassurance-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.65rem;
}

.reassurance-pill {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  padding: 0.4rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: #e2e8f0;
}

.trustpilot-bar {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 0.85rem 1rem;
}

/* FAQ Panels */
.pricing-faq-panel {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  color: #f1f5f9 !important;
  margin-bottom: 0.65rem;
  border-radius: 12px !important;
  overflow: hidden;
}

.pricing-faq-question {
  font-weight: 600;
  font-size: 0.95rem;
  color: #ffffff !important;
}

.pricing-faq-answer {
  color: #cbd5e1 !important;
  font-size: 0.9rem;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .pricing-page {
    padding-top: 0.25rem !important;
  }
}
</style>
