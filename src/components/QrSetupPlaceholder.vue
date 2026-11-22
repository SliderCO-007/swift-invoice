<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'not_connected', // 'not_connected' | 'pending_verification' | 'invalid_account'
  },
  compact: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['connect-stripe'])

const config = computed(() => {
  if (props.status === 'invalid_account') {
    return {
      variantClass: 'variant-error',
      pill: 'QR Paused • Owner Preview Only',
      title: 'Reconnect Stripe for QR Pay',
      desc: 'Your Stripe account was disconnected. Reconnect to restore Scan-to-Pay QR codes on your invoices.',
      cta: 'Reconnect Stripe',
    }
  }
  if (props.status === 'pending_verification') {
    return {
      variantClass: 'variant-warning',
      pill: 'Verification Pending • Hidden on PDF',
      title: 'Finish Setup to Show QR Code',
      desc: 'Complete your remaining Stripe verification steps to display Scan-to-Pay QR codes on this invoice.',
      cta: 'Finish Stripe Setup',
    }
  }
  return {
    variantClass: 'variant-default',
    pill: 'Preview Only • Hidden on PDF',
    title: 'Scan-to-Pay QR Code Disabled',
    desc: 'Connect your Stripe payment account to add an instant Apple Pay, Google Pay & Card QR code here.',
    cta: 'Connect Stripe',
  }
})
</script>

<template>
  <div
    class="qr-setup-placeholder no-print"
    :class="[config.variantClass, { 'is-compact': compact }]"
    data-html2canvas-ignore="true"
  >
    <div class="placeholder-pill">{{ config.pill }}</div>

    <div class="placeholder-body">
      <div class="placeholder-qr-icon" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="4" width="14" height="14" rx="2.5" stroke="currentColor" stroke-width="2.5" />
          <rect x="8.5" y="8.5" width="5" height="5" rx="0.8" fill="currentColor" />
          <rect x="30" y="4" width="14" height="14" rx="2.5" stroke="currentColor" stroke-width="2.5" />
          <rect x="34.5" y="8.5" width="5" height="5" rx="0.8" fill="currentColor" />
          <rect x="4" y="30" width="14" height="14" rx="2.5" stroke="currentColor" stroke-width="2.5" />
          <rect x="8.5" y="34.5" width="5" height="5" rx="0.8" fill="currentColor" />
          <rect x="23" y="23" width="5" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="31" y="23" width="5" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="39" y="23" width="5" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="23" y="31" width="5" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="31" y="39" width="5" height="5" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="39" y="31" width="5" height="13" rx="1" fill="currentColor" opacity="0.55" />
        </svg>
      </div>

      <div class="placeholder-text">
        <p class="placeholder-title">{{ config.title }}</p>
        <p class="placeholder-desc">{{ config.desc }}</p>
      </div>
    </div>

    <button
      type="button"
      class="placeholder-cta"
      :disabled="loading"
      @click="emit('connect-stripe')"
    >
      <span v-if="loading">Connecting…</span>
      <span v-else>{{ config.cta }} →</span>
    </button>

    <p class="placeholder-footnote">
      Only visible to you — will not appear on downloaded or emailed PDFs.
    </p>
  </div>
</template>

<style scoped>
.qr-setup-placeholder {
  margin-top: 0.75rem;
  padding: 0.9rem 1rem;
  border-radius: 10px;
  border: 1.5px dashed #94a3b8;
  background: #f8fafc;
  color: #1e293b;
  text-align: left;
  max-width: 300px;
  box-sizing: border-box;
  font-family: 'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
}

.qr-setup-placeholder.variant-default {
  border-color: rgba(99, 91, 255, 0.45);
  background: rgba(99, 91, 255, 0.04);
}

.qr-setup-placeholder.variant-warning {
  border-color: rgba(217, 119, 6, 0.5);
  background: rgba(245, 158, 11, 0.06);
}

.qr-setup-placeholder.variant-error {
  border-color: rgba(220, 38, 38, 0.5);
  background: rgba(239, 68, 68, 0.05);
}

.qr-setup-placeholder.is-compact {
  max-width: 100%;
  padding: 0.75rem 0.8rem;
  text-align: center;
}

.placeholder-pill {
  display: inline-block;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 7px;
  border-radius: 999px;
  margin-bottom: 0.55rem;
  background: rgba(99, 91, 255, 0.12);
  color: #4f46e5;
}

.variant-warning .placeholder-pill {
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}

.variant-error .placeholder-pill {
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
}

.placeholder-body {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  margin-bottom: 0.7rem;
}

.is-compact .placeholder-body {
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
}

.placeholder-qr-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px dashed #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #635bff;
}

.variant-warning .placeholder-qr-icon {
  color: #d97706;
}

.variant-error .placeholder-qr-icon {
  color: #dc2626;
}

.placeholder-text {
  min-width: 0;
  flex: 1;
}

.placeholder-title {
  margin: 0 0 0.2rem 0;
  font-size: 0.82rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.placeholder-desc {
  margin: 0;
  font-size: 0.74rem;
  color: #475569;
  line-height: 1.4;
}

.placeholder-cta {
  width: 100%;
  border: none;
  border-radius: 7px;
  padding: 0.48rem 0.8rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #ffffff;
  background: #635bff;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.12s ease;
}

.placeholder-cta:hover:not(:disabled) {
  background: #4f46e5;
}

.placeholder-cta:disabled {
  opacity: 0.65;
  cursor: wait;
}

.variant-warning .placeholder-cta {
  background: #d97706;
}

.variant-warning .placeholder-cta:hover:not(:disabled) {
  background: #b45309;
}

.variant-error .placeholder-cta {
  background: #dc2626;
}

.variant-error .placeholder-cta:hover:not(:disabled) {
  background: #b91c1c;
}

.placeholder-footnote {
  margin: 0.45rem 0 0 0;
  font-size: 0.66rem;
  color: #64748b;
  font-style: italic;
  line-height: 1.3;
}

@media (max-width: 768px) {
  .qr-setup-placeholder {
    max-width: 100%;
  }
}

@media print {
  .qr-setup-placeholder {
    display: none !important;
  }
}
</style>
