<script setup>
import { computed } from 'vue';
import { useMeta } from '../composables/useMeta';
import { buildSolutionJsonLd } from '../data/solutionPages';
import StripeTrustBadge from './StripeTrustBadge.vue';
import TrustpilotWidget from './TrustpilotWidget.vue';

const props = defineProps({
  page: {
    type: Object,
    required: true,
  },
});

const schemaGraph = computed(() => buildSolutionJsonLd(props.page));

useMeta(props.page.metaTitle, props.page.metaDescription, schemaGraph.value);

const accentColorMap = {
  teal: '#2dd4bf',
  sky: '#38bdf8',
  emerald: '#34d399',
  amber: '#fbbf24',
};
</script>

<template>
  <div class="solution-page">
    <main class="solution-main">
      <!-- Breadcrumb -->
      <v-container class="solution-container pt-6 pb-0">
        <nav aria-label="Breadcrumb" class="breadcrumb-nav">
          <router-link to="/" class="breadcrumb-link">Home</router-link>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-current">{{ page.breadcrumbName }}</span>
        </nav>
      </v-container>

      <!-- Hero Section -->
      <section class="hero-section">
        <v-container class="solution-container py-10 py-md-14 text-center">
          <div class="hero-eyebrow mb-5">
            <v-icon size="16" color="#2dd4bf" class="mr-2">{{ page.hero.eyebrowIcon }}</v-icon>
            <span>{{ page.hero.eyebrow }}</span>
          </div>

          <h1 class="hero-title mx-auto mb-4">
            {{ page.hero.headline }}
            <span class="hero-title-gradient d-block mt-1">{{ page.hero.headlineHighlight }}</span>
          </h1>

          <p class="hero-subtitle mx-auto mb-8">
            {{ page.hero.subtitle }}
          </p>

          <div class="hero-cta-group d-flex flex-column flex-sm-row justify-center align-center ga-4 mb-8">
            <v-btn
              :to="page.hero.primaryCta.to"
              color="primary"
              size="x-large"
              rounded="pill"
              class="cta-primary font-weight-bold px-6 px-sm-8"
            >
              <span>{{ page.hero.primaryCta.label }}</span>
              <v-icon end class="flex-shrink-0">mdi-arrow-right</v-icon>
            </v-btn>
            <v-btn
              :to="page.hero.secondaryCta.to"
              variant="outlined"
              size="x-large"
              rounded="pill"
              class="cta-secondary font-weight-semibold px-6 px-sm-7"
            >
              <span>{{ page.hero.secondaryCta.label }}</span>
            </v-btn>
          </div>

          <div class="trust-pill-row">
            <span v-for="(pill, idx) in page.hero.trustPills" :key="idx" class="trust-pill">
              <v-icon size="16" color="#2dd4bf" class="mr-1">{{ pill.icon }}</v-icon>
              {{ pill.text }}
            </span>
          </div>
        </v-container>
      </section>

      <!-- Target Audience Strip -->
      <section class="section-block">
        <v-container class="solution-container">
          <v-card class="glass-panel pa-6 pa-md-8 text-center">
            <h2 class="section-title-sm mb-2">{{ page.audienceSection.title }}</h2>
            <p class="section-subtitle mx-auto mb-6">{{ page.audienceSection.subtitle }}</p>
            <div class="audience-chip-grid">
              <span v-for="(tag, idx) in page.audienceSection.tags" :key="idx" class="audience-chip">
                <v-icon size="15" color="#38bdf8" class="mr-1">mdi-check-circle-outline</v-icon>
                {{ tag }}
              </span>
            </div>
          </v-card>
        </v-container>
      </section>

      <!-- Core Pillars Grid -->
      <section class="section-block">
        <v-container class="solution-container">
          <div class="text-center mb-10">
            <h2 class="section-title mb-3">{{ page.pillarsSection.title }}</h2>
            <p class="section-subtitle mx-auto">{{ page.pillarsSection.subtitle }}</p>
          </div>

          <v-row>
            <v-col
              v-for="(item, idx) in page.pillarsSection.items"
              :key="idx"
              cols="12"
              md="6"
            >
              <v-card class="glass-card pillar-card pa-6 pa-md-7 h-100">
                <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
                  <div class="pillar-icon-box" :class="`accent-${item.accent}`">
                    <v-icon size="28" :color="accentColorMap[item.accent] || '#2dd4bf'">
                      {{ item.icon }}
                    </v-icon>
                  </div>
                  <span class="pillar-badge">{{ item.badge }}</span>
                </div>
                <h3 class="pillar-title mb-3">{{ item.title }}</h3>
                <p class="pillar-desc mb-0">{{ item.description }}</p>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </section>

      <!-- Structured Comparison Table -->
      <section class="section-block">
        <v-container class="solution-container">
          <div class="text-center mb-8">
            <h2 class="section-title mb-3">{{ page.comparisonSection.title }}</h2>
            <p class="section-subtitle mx-auto">{{ page.comparisonSection.subtitle }}</p>
          </div>

          <v-card class="glass-panel table-card overflow-hidden">
            <div class="table-scroll">
              <table class="comparison-table">
                <thead>
                  <tr>
                    <th
                      v-for="(header, hIdx) in page.comparisonSection.headers"
                      :key="hIdx"
                      :class="{ 'col-highlight': hIdx === page.comparisonSection.headers.length - 1 }"
                    >
                      {{ header }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rIdx) in page.comparisonSection.rows" :key="rIdx">
                    <td class="row-label">{{ row.label }}</td>
                    <td
                      v-for="(cell, cIdx) in row.cells"
                      :key="cIdx"
                      :data-label="page.comparisonSection.headers[cIdx + 1]"
                      :class="{ 'col-highlight': cIdx === row.cells.length - 1 }"
                    >
                      {{ cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </v-card>

          <p class="table-footnote text-center mt-4 mx-auto">
            {{ page.comparisonSection.footnote }}
          </p>
        </v-container>
      </section>

      <!-- 4-Step Workflow -->
      <section class="section-block">
        <v-container class="solution-container">
          <div class="text-center mb-10">
            <h2 class="section-title mb-3">{{ page.workflowSection.title }}</h2>
          </div>

          <v-row>
            <v-col
              v-for="step in page.workflowSection.steps"
              :key="step.number"
              cols="12"
              sm="6"
              md="3"
            >
              <v-card class="glass-card step-card pa-6 h-100">
                <div class="step-badge mb-4">{{ step.number }}</div>
                <h3 class="step-title mb-2">{{ step.title }}</h3>
                <p class="step-desc mb-0">{{ step.description }}</p>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </section>

      <!-- Transparent Pricing Snapshot -->
      <section class="section-block">
        <v-container class="solution-container">
          <div class="text-center mb-8">
            <h2 class="section-title mb-2">Simple, Transparent Pricing — 0% Platform Fees</h2>
            <p class="section-subtitle mx-auto">
              Start free with zero lock-in, then upgrade only when your billing volume or crew grows.
            </p>
          </div>

          <v-row align="stretch">
            <v-col cols="12" md="4">
              <v-card class="glass-card pricing-mini-card pa-6 h-100 d-flex flex-column">
                <div class="plan-label">Free</div>
                <div class="plan-price">$0<span>/mo</span></div>
                <p class="plan-summary flex-grow-1">
                  3 invoices/month, 1 active project with time tracking &amp; 1-click conversion, AI Voice-to-Invoice, Stripe Connect (0% ScanGo fee), Text-2-Pay SMS, and 6 templates.
                </p>
                <v-btn to="/register" variant="outlined" color="#38bdf8" block rounded="pill" class="font-weight-semibold">
                  Start Free
                </v-btn>
              </v-card>
            </v-col>

            <v-col cols="12" md="4">
              <v-card class="glass-card pricing-mini-card pricing-mini-featured pa-6 h-100 d-flex flex-column">
                <div class="plan-label text-sky">Pro &bull; Most Popular</div>
                <div class="plan-price">$12<span>/mo</span></div>
                <div class="plan-annual">or $120/yr (2 months free)</div>
                <p class="plan-summary flex-grow-1">
                  Unlimited invoices &amp; unlimited active projects, mobile receipt photo capture, automated payment reminders, up to 2 seats, CSV exports, and 0% ScanGo platform fees.
                </p>
                <v-btn to="/pricing" color="primary" block rounded="pill" class="font-weight-bold">
                  View Pro Plan
                </v-btn>
              </v-card>
            </v-col>

            <v-col cols="12" md="4">
              <v-card class="glass-card pricing-mini-card pricing-mini-team pa-6 h-100 d-flex flex-column">
                <div class="plan-label text-teal">Team &bull; Best for Crews</div>
                <div class="plan-price">$29<span>/mo</span></div>
                <div class="plan-annual">or $290/yr (save $58/yr)</div>
                <p class="plan-summary flex-grow-1">
                  Everything in Pro plus unlimited crew seats with zero per-user tax, owner-only revenue privacy, payroll-ready team hours CSV exports, and VIP priority support.
                </p>
                <v-btn to="/pricing" color="teal-accent-3" block rounded="pill" class="font-weight-bold text-slate-950">
                  View Team Plan
                </v-btn>
              </v-card>
            </v-col>
          </v-row>

          <div class="mt-8">
            <StripeTrustBadge :show-microcopy="true" />
            <div class="trustpilot-bar mt-5">
              <TrustpilotWidget />
            </div>
          </div>
        </v-container>
      </section>

      <!-- Page-Specific FAQs -->
      <section id="faq" class="section-block">
        <v-container class="solution-container" style="max-width: 880px;">
          <div class="text-center mb-8">
            <h2 class="section-title mb-2">Frequently Asked Questions</h2>
            <p class="section-subtitle mx-auto">
              Direct answers about {{ page.breadcrumbName.toLowerCase() }}, pricing, and payments on ScanGo Invoice.
            </p>
          </div>

          <v-expansion-panels variant="accordion" class="faq-panels">
            <v-expansion-panel
              v-for="(faq, idx) in page.faqs"
              :key="idx"
              class="faq-panel"
            >
              <v-expansion-panel-title class="faq-question">
                {{ faq.question }}
              </v-expansion-panel-title>
              <v-expansion-panel-text class="faq-answer">
                {{ faq.answer }}
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-container>
      </section>

      <!-- Cross-Link & Related Guides -->
      <section class="section-block pb-14">
        <v-container class="solution-container">
          <v-card class="glass-panel crosslink-card pa-6 pa-md-8 mb-8">
            <div class="d-flex flex-column flex-md-row align-start align-md-center justify-space-between ga-6">
              <div>
                <div class="crosslink-eyebrow mb-2">{{ page.crossLink.eyebrow }}</div>
                <h2 class="crosslink-title mb-2">{{ page.crossLink.title }}</h2>
                <p class="crosslink-desc mb-0">{{ page.crossLink.description }}</p>
              </div>
              <v-btn
                :to="page.crossLink.to"
                color="primary"
                variant="tonal"
                size="large"
                rounded="pill"
                class="crosslink-btn flex-shrink-0 font-weight-bold px-6"
              >
                <span>{{ page.crossLink.ctaLabel }}</span>
                <v-icon end class="flex-shrink-0">mdi-arrow-right</v-icon>
              </v-btn>
            </div>
          </v-card>

          <div class="related-guides">
            <h3 class="related-heading mb-4">Related Guides &amp; Fee Breakdowns</h3>
            <v-row>
              <v-col
                v-for="(guide, idx) in page.relatedGuides"
                :key="idx"
                cols="12"
                md="4"
              >
                <router-link :to="guide.to" class="guide-link-card d-flex align-center justify-space-between pa-4 h-100">
                  <span>{{ guide.title }}</span>
                  <v-icon size="18" color="#38bdf8" class="ml-3 flex-shrink-0">mdi-arrow-right</v-icon>
                </router-link>
              </v-col>
            </v-row>
          </div>
        </v-container>
      </section>
    </main>

    <footer class="footer">
      <v-container class="solution-container text-center">
        <p class="mb-0">
          &copy; 2026 ScanGo Invoice. All rights reserved. |
          <a href="mailto:support@scangoinvoice.com">support@scangoinvoice.com</a> |
          <router-link to="/contractor-invoicing">Contractor Invoicing</router-link> |
          <router-link to="/project-invoicing">Project Invoicing</router-link> |
          <router-link to="/pricing">Pricing</router-link> |
          <router-link to="/blog">Blog</router-link> |
          <router-link to="/privacy">Privacy Policy</router-link> |
          <router-link to="/terms">Terms of Service</router-link>
        </p>
      </v-container>
    </footer>
  </div>
</template>

<style scoped>
.solution-page {
  min-height: 100vh;
  background-color: #111d2f;
  color: #f1f5f9;
  font-family: 'Poppins', sans-serif;
  overflow-x: hidden;
}

.solution-container {
  max-width: 1120px;
  margin: 0 auto;
}

/* Breadcrumb */
.breadcrumb-nav {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #94a3b8;
}

.breadcrumb-link {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 500;
}

.breadcrumb-link:hover {
  text-decoration: underline;
}

.breadcrumb-sep {
  color: #475569;
}

.breadcrumb-current {
  color: #e2e8f0;
  font-weight: 600;
}

/* Hero */
.hero-section {
  background: radial-gradient(circle at 50% 0%, rgba(45, 212, 191, 0.12) 0%, rgba(17, 29, 47, 0) 60%);
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  background: rgba(45, 212, 191, 0.08);
  border: 1px solid rgba(45, 212, 191, 0.3);
  color: #cbd5e1;
  font-size: 0.82rem;
  font-weight: 600;
}

.hero-title {
  font-size: clamp(2rem, 4.5vw, 3.2rem);
  font-weight: 800;
  line-height: 1.15;
  color: #ffffff;
  max-width: 900px;
}

.hero-title-gradient {
  background: linear-gradient(90deg, #2dd4bf 0%, #38bdf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.1rem;
  line-height: 1.65;
  color: #cbd5e1;
  max-width: 740px;
}

.cta-primary {
  text-transform: none;
  letter-spacing: 0;
  max-width: 100%;
  height: auto !important;
  min-height: 52px;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  background: linear-gradient(135deg, #0ea5e9 0%, #10b981 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 10px 28px rgba(14, 165, 233, 0.35) !important;
}

.cta-secondary {
  text-transform: none;
  letter-spacing: 0;
  max-width: 100%;
  height: auto !important;
  min-height: 52px;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  border-color: rgba(148, 163, 184, 0.45) !important;
  color: #f1f5f9 !important;
}

.crosslink-btn {
  text-transform: none;
  letter-spacing: 0;
  max-width: 100%;
  height: auto !important;
  min-height: 46px;
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}

.cta-primary :deep(.v-btn__content),
.cta-secondary :deep(.v-btn__content),
.crosslink-btn :deep(.v-btn__content) {
  white-space: normal;
  text-align: center;
  line-height: 1.3;
}

.trust-pill-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}

.trust-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.82rem;
  color: #e2e8f0;
  font-weight: 500;
}

/* Sections */
.section-block {
  padding: 2.5rem 0;
}

.section-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 700;
  color: #ffffff;
}

.section-title-sm {
  font-size: 1.4rem;
  font-weight: 700;
  color: #ffffff;
}

.section-subtitle {
  font-size: 1rem;
  color: #94a3b8;
  max-width: 720px;
  line-height: 1.6;
}

/* Glass Surfaces */
.glass-panel,
.glass-card {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.09) !important;
  border-radius: 18px !important;
  color: #f1f5f9 !important;
  backdrop-filter: blur(14px);
}

.audience-chip-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.audience-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.95rem;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.24);
  font-size: 0.86rem;
  font-weight: 500;
  color: #e2e8f0;
}

/* Pillars */
.pillar-card {
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.pillar-card:hover {
  transform: translateY(-4px);
  border-color: rgba(45, 212, 191, 0.35) !important;
}

.pillar-icon-box {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.pillar-badge {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #5eead4;
  background: rgba(45, 212, 191, 0.1);
  border: 1px solid rgba(45, 212, 191, 0.28);
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
}

.pillar-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
}

.pillar-desc {
  font-size: 0.95rem;
  line-height: 1.65;
  color: #cbd5e1;
}

/* Comparison Table */
.table-scroll {
  overflow-x: auto;
}

.comparison-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 620px;
}

.comparison-table thead th {
  padding: 1rem 1.2rem;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
  text-align: center;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.comparison-table thead th:first-child {
  text-align: left;
}

.comparison-table tbody td {
  padding: 1rem 1.2rem;
  font-size: 0.95rem;
  color: #cbd5e1;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.comparison-table tbody tr:last-child td {
  border-bottom: none;
}

.comparison-table td.row-label {
  text-align: left;
  font-weight: 600;
  color: #ffffff;
}

.comparison-table .col-highlight {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  font-weight: 700;
}

.table-footnote {
  font-size: 0.82rem;
  color: #94a3b8;
  max-width: 820px;
  line-height: 1.5;
}

/* Workflow Steps */
.step-badge {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0ea5e9 0%, #10b981 100%);
  color: #ffffff;
  font-weight: 800;
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.step-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #ffffff;
}

.step-desc {
  font-size: 0.9rem;
  line-height: 1.55;
  color: #cbd5e1;
}

/* Pricing Mini Cards */
.pricing-mini-featured {
  border-color: rgba(56, 189, 248, 0.45) !important;
  background: linear-gradient(180deg, rgba(14, 165, 233, 0.14) 0%, rgba(255, 255, 255, 0.03) 100%) !important;
}

.pricing-mini-team {
  border-color: rgba(45, 212, 191, 0.35) !important;
  background: linear-gradient(180deg, rgba(13, 148, 136, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%) !important;
}

.plan-label {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
  margin-bottom: 0.4rem;
}

.text-sky { color: #38bdf8; }
.text-teal { color: #2dd4bf; }

.plan-price {
  font-size: 2.3rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.1;
}

.plan-price span {
  font-size: 1rem;
  font-weight: 500;
  color: #94a3b8;
}

.plan-annual {
  font-size: 0.82rem;
  color: #5eead4;
  font-weight: 600;
  margin-top: 0.2rem;
}

.plan-summary {
  font-size: 0.9rem;
  line-height: 1.55;
  color: #cbd5e1;
  margin: 0.9rem 0 1.25rem;
}

.trustpilot-bar {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 0.85rem 1rem;
}

/* FAQ */
.faq-panel {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  color: #f1f5f9 !important;
  margin-bottom: 0.65rem;
  border-radius: 12px !important;
  overflow: hidden;
}

.faq-question {
  font-weight: 600;
  font-size: 0.98rem;
  color: #ffffff !important;
}

.faq-answer {
  color: #cbd5e1 !important;
  font-size: 0.94rem;
  line-height: 1.65;
}

/* Crosslink & Related */
.crosslink-card {
  border-color: rgba(56, 189, 248, 0.28) !important;
}

.crosslink-eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #2dd4bf;
}

.crosslink-title {
  font-size: 1.35rem;
  font-weight: 700;
  color: #ffffff;
}

.crosslink-desc {
  font-size: 0.95rem;
  color: #cbd5e1;
  max-width: 660px;
}

.related-heading {
  font-size: 1rem;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.guide-link-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  color: #e2e8f0;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.guide-link-card:hover {
  border-color: rgba(56, 189, 248, 0.4);
  transform: translateY(-2px);
  color: #ffffff;
}

/* Footer */
.footer {
  background-color: #0a111c;
  color: #94a3b8;
  padding: 2rem 0;
  font-size: 0.88rem;
  line-height: 1.9;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.footer a {
  color: #f1f5f9;
  text-decoration: none;
}

.footer a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .comparison-table {
    min-width: 0;
  }

  .comparison-table thead {
    display: none;
  }

  .comparison-table tbody,
  .comparison-table tr,
  .comparison-table td {
    display: block;
    width: 100%;
  }

  .comparison-table tr {
    padding: 0.9rem 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .comparison-table tr:last-child {
    border-bottom: none;
  }

  .comparison-table tbody td {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.6rem;
    text-align: right;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    font-size: 0.9rem;
  }

  .comparison-table tbody td:last-child {
    border-bottom: none;
    border-radius: 8px;
    margin-top: 0.25rem;
  }

  .comparison-table td.row-label {
    display: block;
    text-align: left;
    font-size: 1rem;
    padding: 0 0 0.5rem;
    margin-bottom: 0.25rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .comparison-table tbody td[data-label]::before {
    content: attr(data-label);
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #94a3b8;
    text-align: left;
    flex-shrink: 0;
  }

  .comparison-table tbody td.col-highlight[data-label]::before {
    color: #a7f3d0;
  }
}

@media (max-width: 600px) {
  .hero-eyebrow {
    border-radius: 16px;
    max-width: 100%;
    text-align: left;
    font-size: 0.78rem;
  }

  .hero-cta-group {
    width: 100%;
  }

  .hero-cta-group .v-btn,
  .crosslink-btn {
    width: 100%;
  }

  .trust-pill {
    max-width: 100%;
    font-size: 0.78rem;
  }
}
</style>
