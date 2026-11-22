<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../composables/useFirebase.js'
import { useQrCode } from '../composables/useQrCode'
import StripeTrustBadge from './StripeTrustBadge.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  invoice: {
    type: Object,
    default: null,
  },
  settings: {
    type: Object,
    default: null,
  },
  chargesEnabled: {
    type: Boolean,
    default: false,
  },
  stripeConnectState: {
    type: String,
    default: 'not_connected', // 'not_connected' | 'pending_verification' | 'invalid_account'
  },
  stripeConnectLoading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'connect-stripe', 'invoice-paid'])

const isMobileViewport = ref(false)
const isPaidLive = ref(false)
const copiedLink = ref(false)
const wakeLockActive = ref(false)

let unsubscribeInvoice = null
let wakeLockSentinel = null
let copyResetTimer = null
let mediaQuery = null

const handleMediaChange = (e) => {
  isMobileViewport.value = e.matches
}

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia('(max-width: 600px)')
    isMobileViewport.value = mediaQuery.matches
    mediaQuery.addEventListener?.('change', handleMediaChange)
  }
})

const dialogOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const companyName = computed(() => {
  return props.settings?.company?.name || props.invoice?.sender?.name || 'ScanGo Invoice'
})

const companyLogoUrl = computed(() => {
  const url = props.settings?.company?.logoUrl
  if (!url) return null
  return url
})

const showHeaderLogo = computed(() => {
  return Boolean(companyLogoUrl.value && companyLogoUrl.value !== '/Logo.png')
})

const paymentUrl = computed(() => {
  if (!props.modelValue || !props.chargesEnabled || !props.invoice?.id) return null
  return `${window.location.origin}/pay/${props.invoice.id}`
})

const { qrDataUrl } = useQrCode(paymentUrl, companyLogoUrl, { size: 480, margin: 2 })

const formattedAmount = computed(() => {
  const amount = props.invoice?.total ?? 0
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: props.settings?.currency || 'USD',
  }).format(amount)
})

const closeDialog = () => {
  dialogOpen.value = false
}

const copyPaymentLink = async () => {
  if (!paymentUrl.value) return
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(paymentUrl.value)
    } else {
      const tempInput = document.createElement('textarea')
      tempInput.value = paymentUrl.value
      tempInput.style.position = 'fixed'
      tempInput.style.opacity = '0'
      document.body.appendChild(tempInput)
      tempInput.select()
      document.execCommand('copy')
      document.body.removeChild(tempInput)
    }
    copiedLink.value = true
    clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => {
      copiedLink.value = false
    }, 2500)
  } catch (err) {
    console.warn('Could not copy payment link:', err)
  }
}

const releaseWakeLock = async () => {
  if (wakeLockSentinel) {
    try {
      await wakeLockSentinel.release()
    } catch {
      // Ignore release errors when browser already released sentinel
    }
    wakeLockSentinel = null
  }
  wakeLockActive.value = false
}

const requestWakeLock = async () => {
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return
  if (!props.modelValue || !props.chargesEnabled || isPaidLive.value) return
  if (document.visibilityState !== 'visible') return

  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen')
    wakeLockActive.value = true
    wakeLockSentinel.addEventListener?.('release', () => {
      wakeLockActive.value = false
    })
  } catch {
    wakeLockActive.value = false
  }
}

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible' && props.modelValue && props.chargesEnabled && !isPaidLive.value) {
    requestWakeLock()
  }
}

const stopInvoiceListener = () => {
  if (unsubscribeInvoice) {
    unsubscribeInvoice()
    unsubscribeInvoice = null
  }
}

const startInvoiceListener = () => {
  stopInvoiceListener()
  if (!props.invoice?.id) return

  const invoiceRef = doc(db, 'invoices', props.invoice.id)
  unsubscribeInvoice = onSnapshot(
    invoiceRef,
    (snap) => {
      if (!snap.exists()) return
      const data = snap.data()
      if ((data.status || '').toLowerCase() === 'paid') {
        if (!isPaidLive.value) {
          isPaidLive.value = true
          releaseWakeLock()
          emit('invoice-paid', {
            paidAt: data.paidAt?.toDate ? data.paidAt.toDate() : new Date(),
          })
        }
      }
    },
    (err) => {
      console.warn('Real-time QR payment listener error:', err)
    }
  )
}

const teardownActiveSession = () => {
  stopInvoiceListener()
  releaseWakeLock()
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
}

watch(
  [() => props.modelValue, () => props.chargesEnabled, () => props.invoice?.id],
  ([open, enabled, invoiceId]) => {
    if (open) {
      copiedLink.value = false
      isPaidLive.value = (props.invoice?.status || '').toLowerCase() === 'paid'

      if (enabled && invoiceId && !isPaidLive.value) {
        startInvoiceListener()
        requestWakeLock()
        document.addEventListener('visibilitychange', handleVisibilityChange)
      } else {
        teardownActiveSession()
      }
    } else {
      teardownActiveSession()
      isPaidLive.value = false
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  teardownActiveSession()
  clearTimeout(copyResetTimer)
  mediaQuery?.removeEventListener?.('change', handleMediaChange)
})
</script>

<template>
  <v-dialog
    v-model="dialogOpen"
    :fullscreen="isMobileViewport"
    :max-width="isMobileViewport ? undefined : 460"
    transition="dialog-bottom-transition"
    content-class="present-qr-dialog-wrapper"
  >
    <div class="present-qr-card" :class="{ 'is-mobile-fullscreen': isMobileViewport }">
      <!-- Top Bar -->
      <div class="present-qr-topbar">
        <div class="merchant-brand">
          <img
            v-if="showHeaderLogo"
            :src="companyLogoUrl"
            :alt="companyName"
            class="merchant-logo"
          />
          <div class="merchant-meta">
            <span class="merchant-name">{{ companyName }}</span>
            <span v-if="invoice?.invoiceNumber" class="invoice-pill">
              Invoice #{{ invoice.invoiceNumber }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="close-icon-btn"
          aria-label="Close QR payment screen"
          @click="closeDialog"
        >
          <v-icon size="22">mdi-close</v-icon>
        </button>
      </div>

      <!-- STATE 1: Payment Received Live Celebration -->
      <div v-if="chargesEnabled && isPaidLive" class="present-qr-state state-paid">
        <div class="paid-check-circle">
          <v-icon size="52" color="#ffffff">mdi-check</v-icon>
        </div>
        <h2 class="paid-title">Payment Received!</h2>
        <p class="paid-amount">{{ formattedAmount }}</p>
        <p class="paid-subtitle">
          Invoice <strong>#{{ invoice?.invoiceNumber }}</strong>
          <template v-if="invoice?.client?.name">
            for <strong>{{ invoice.client.name }}</strong>
          </template>
          has been automatically marked as <strong>Paid</strong>.
        </p>

        <v-btn
          color="#10b981"
          size="x-large"
          variant="flat"
          block
          class="text-white font-weight-bold text-none rounded-xl mt-6 done-btn"
          prepend-icon="mdi-check-circle-outline"
          @click="closeDialog"
        >
          Done — Back to Invoice
        </v-btn>
      </div>

      <!-- STATE 2: Active Scan-to-Pay Customer Terminal -->
      <div v-else-if="chargesEnabled" class="present-qr-state state-terminal">
        <div class="amount-block">
          <span class="amount-label">Amount Due</span>
          <div class="amount-value">{{ formattedAmount }}</div>
          <span v-if="invoice?.client?.name" class="client-caption">
            For {{ invoice.client.name }}
          </span>
        </div>

        <div class="qr-stage-card">
          <img
            v-if="qrDataUrl"
            :src="qrDataUrl"
            alt="Scan to pay invoice"
            class="terminal-qr-img"
          />
          <div v-else class="qr-loading-box">
            <v-progress-circular indeterminate color="#0284c7" size="42" />
          </div>
          <p class="scan-instruction">
            <v-icon size="18" color="#0284c7" class="mr-1">mdi-camera-outline</v-icon>
            Point your camera to scan &amp; pay
          </p>
        </div>

        <div class="accepted-methods-row">
          <span class="method-pill">Apple Pay</span>
          <span class="method-pill">Google Pay</span>
          <span class="method-pill">Card</span>
          <span class="method-pill">ACH</span>
        </div>

        <div class="live-status-strip">
          <span class="live-pulse-dot" aria-hidden="true"></span>
          <span>Waiting for payment…</span>
          <span v-if="wakeLockActive" class="awake-pill">Screen awake</span>
        </div>

        <div class="terminal-footer-actions">
          <v-btn
            variant="outlined"
            :color="copiedLink ? '#34d399' : '#38bdf8'"
            size="large"
            class="text-none font-weight-bold rounded-xl copy-link-btn"
            :prepend-icon="copiedLink ? 'mdi-check' : 'mdi-content-copy'"
            @click="copyPaymentLink"
          >
            {{ copiedLink ? 'Payment Link Copied!' : 'Copy Payment Link' }}
          </v-btn>

          <v-btn
            variant="text"
            color="grey-lighten-1"
            size="large"
            class="text-none font-weight-medium rounded-xl"
            @click="closeDialog"
          >
            Close
          </v-btn>
        </div>
      </div>

      <!-- STATE 3: Stripe Not Connected / Pending Verification / Invalid Account -->
      <div v-else class="present-qr-state state-setup">
        <div
          class="setup-icon-badge"
          :class="{
            'is-warning': stripeConnectState === 'pending_verification',
            'is-error': stripeConnectState === 'invalid_account',
          }"
        >
          <v-icon
            size="34"
            :color="
              stripeConnectState === 'invalid_account'
                ? '#f87171'
                : stripeConnectState === 'pending_verification'
                  ? '#fbbf24'
                  : '#38bdf8'
            "
          >
            {{ stripeConnectState === 'invalid_account' ? 'mdi-alert-circle-outline' : 'mdi-qrcode-scan' }}
          </v-icon>
        </div>

        <h2 class="setup-title">
          <template v-if="stripeConnectState === 'invalid_account'">
            Reconnect Stripe to Show QR Codes
          </template>
          <template v-else-if="stripeConnectState === 'pending_verification'">
            Finish Stripe Setup to Collect In-Person
          </template>
          <template v-else>
            Turn Your Phone Into a Payment Terminal
          </template>
        </h2>

        <p class="setup-desc">
          <template v-if="stripeConnectState === 'invalid_account'">
            Your Stripe payment account appears to have been disconnected or disabled. Reconnect your account to display Scan-to-Pay QR codes to clients on site.
          </template>
          <template v-else-if="stripeConnectState === 'pending_verification'">
            Your Stripe account is connected, but verification isn't complete yet. Finish setup in Stripe to show a live Scan-to-Pay QR code right on your phone.
          </template>
          <template v-else>
            Connect your Stripe payment account in about 2 minutes to display a scannable QR code on your phone—clients point their camera and pay via Apple Pay, Google Pay, or card in seconds.
          </template>
        </p>

        <div class="setup-trust-wrap">
          <StripeTrustBadge :company-name="companyName" />
        </div>

        <div class="setup-actions">
          <v-btn
            :color="
              stripeConnectState === 'invalid_account'
                ? '#ef4444'
                : stripeConnectState === 'pending_verification'
                  ? '#d97706'
                  : '#0284c7'
            "
            size="large"
            variant="flat"
            block
            :loading="stripeConnectLoading"
            class="text-white font-weight-bold text-none rounded-xl setup-cta-btn"
            prepend-icon="mdi-credit-card-outline"
            @click="emit('connect-stripe')"
          >
            <template v-if="stripeConnectState === 'invalid_account'">Reconnect Stripe Account</template>
            <template v-else-if="stripeConnectState === 'pending_verification'">Finish Stripe Verification</template>
            <template v-else>Connect Stripe to Enable QR Pay</template>
          </v-btn>

          <v-btn
            variant="text"
            color="grey-lighten-1"
            size="large"
            block
            class="text-none font-weight-medium rounded-xl mt-2"
            @click="closeDialog"
          >
            Not Now
          </v-btn>
        </div>
      </div>
    </div>
  </v-dialog>
</template>

<style scoped>
.present-qr-card {
  background: linear-gradient(180deg, #0f1b2e 0%, #111d2f 65%, #0c1626 100%);
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 24px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  max-height: 92vh;
  padding: 1.25rem 1.5rem 1.5rem;
  font-family: 'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
}

.present-qr-card.is-mobile-fullscreen {
  border-radius: 0;
  border: none;
  max-height: 100dvh;
  min-height: 100dvh;
  padding: max(1rem, env(safe-area-inset-top)) 1.25rem max(1.5rem, env(safe-area-inset-bottom));
}

.present-qr-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.merchant-brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}

.merchant-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 8px;
  padding: 3px;
  flex-shrink: 0;
}

.merchant-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.merchant-name {
  font-size: 0.98rem;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.invoice-pill {
  font-size: 0.76rem;
  color: #94a3b8;
  font-weight: 600;
}

.close-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.close-icon-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.present-qr-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding-top: 1.25rem;
}

/* State 2: Active Terminal */
.amount-block {
  margin-bottom: 1.15rem;
}

.amount-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: #94a3b8;
}

.amount-value {
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.1;
  color: #ffffff;
  letter-spacing: -0.02em;
  margin-top: 0.2rem;
}

.client-caption {
  display: inline-block;
  margin-top: 0.3rem;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.qr-stage-card {
  background: #ffffff;
  border-radius: 22px;
  padding: 1.25rem 1.25rem 1rem;
  box-shadow: 0 18px 42px rgba(2, 132, 199, 0.22), 0 0 0 1px rgba(255, 255, 255, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 296px;
}

.terminal-qr-img {
  width: 248px;
  max-width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  display: block;
  border-radius: 8px;
}

.qr-loading-box {
  width: 248px;
  height: 248px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scan-instruction {
  margin: 0.85rem 0 0;
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.accepted-methods-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.45rem;
  margin-top: 1.1rem;
}

.method-pill {
  font-size: 0.72rem;
  font-weight: 600;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  padding: 3px 10px;
}

.live-status-strip {
  margin-top: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: #7dd3fc;
  background: rgba(14, 165, 233, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.28);
  padding: 5px 12px;
  border-radius: 999px;
}

.live-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #38bdf8;
  box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7);
  animation: qr-live-pulse 1.8s infinite;
}

@keyframes qr-live-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(56, 189, 248, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(56, 189, 248, 0);
  }
}

.awake-pill {
  font-size: 0.68rem;
  color: #a7f3d0;
  border-left: 1px solid rgba(148, 163, 184, 0.3);
  padding-left: 0.5rem;
}

.terminal-footer-actions {
  width: 100%;
  margin-top: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.copy-link-btn {
  width: 100%;
}

/* State 1: Payment Received */
.paid-check-circle {
  width: 88px;
  height: 88px;
  border-radius: 999px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 0 0 12px rgba(16, 185, 129, 0.16), 0 16px 32px rgba(16, 185, 129, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.paid-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 0.4rem;
}

.paid-amount {
  font-size: 2.25rem;
  font-weight: 800;
  color: #34d399;
  margin: 0 0 0.75rem;
}

.paid-subtitle {
  font-size: 0.94rem;
  color: #cbd5e1;
  line-height: 1.5;
  max-width: 340px;
  margin: 0;
}

/* State 3: Stripe Setup Prompt */
.setup-icon-badge {
  width: 68px;
  height: 68px;
  border-radius: 18px;
  background: rgba(14, 165, 233, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.1rem;
}

.setup-icon-badge.is-warning {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(251, 191, 36, 0.4);
}

.setup-icon-badge.is-error {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(248, 113, 113, 0.4);
}

.setup-title {
  font-size: 1.35rem;
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 0.6rem;
  line-height: 1.3;
}

.setup-desc {
  font-size: 0.9rem;
  color: #cbd5e1;
  line-height: 1.55;
  margin: 0 0 1.15rem;
}

.setup-trust-wrap {
  width: 100%;
  text-align: left;
  margin-bottom: 1.25rem;
}

.setup-actions {
  width: 100%;
}

.setup-cta-btn {
  min-height: 48px;
  height: auto !important;
  white-space: normal !important;
  padding: 10px 16px !important;
}
</style>
