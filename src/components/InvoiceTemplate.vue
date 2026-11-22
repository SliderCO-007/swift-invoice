<script setup>
import { computed } from 'vue'
import { format, isValid } from 'date-fns'
import { useQrCode } from '../composables/useQrCode'
import QrSetupPlaceholder from './QrSetupPlaceholder.vue'

const props = defineProps({
  invoice: {
    type: Object,
    required: true,
  },
  settings: {
    type: Object,
    required: true,
  },
  userProfile: {
    type: Object,
    default: null,
  },
  showQrSetupHint: {
    type: Boolean,
    default: false,
  },
  stripeConnectState: {
    type: String,
    default: 'not_connected',
  },
  stripeConnectLoading: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['connect-stripe'])

const subtotal = computed(() => props.invoice.subtotal || 0)
const discountAmount = computed(() => props.invoice.discountAmount || 0)
const taxAmount = computed(() => props.invoice.taxAmount || 0)
const total = computed(() => props.invoice.total || 0)

const paymentUrl = computed(() => {
  if (props.userProfile?.chargesEnabled && props.invoice?.id) {
    return `${window.location.origin}/pay/${props.invoice.id}`
  } else if (props.invoice?.isSample) {
    return `${window.location.origin}/stripe-setup-guide`
  }
  return null
})

const qrLogoUrl = computed(() => {
  if (props.userProfile?.chargesEnabled) {
    return props.settings?.company?.logoUrl || null
  }
  if (props.invoice?.isSample) {
    return props.settings?.company?.logoUrl || '/logo-icon.svg'
  }
  return null
})

const { qrDataUrl: paymentQrImageUrl } = useQrCode(paymentUrl, qrLogoUrl, { size: 300 })


const formatDate = (date) => {
  if (!date) return 'N/A'
  // Check if date is a Firestore timestamp and convert it
  const d = date.toDate ? date.toDate() : new Date(date)
  return isValid(d) ? format(d, 'MMMM d, yyyy') : 'N/A'
}

const formatAddress = (address) => {
  if (!address) return ''
  const parts = [
    address.address1,
    address.address2,
    `${address.city}, ${address.state} ${address.zip}`,
  ]
  return parts.filter(Boolean).join(', ')
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: props.settings?.currency || 'USD' }).format(
    value || 0
  )
}
</script>

<template>
  <div class="invoice-paper" v-if="invoice && settings">
    <section class="invoice-main-header">
      <div class="invoice-brand">
        <img
          v-if="settings?.company?.logoUrl"
          :src="settings.company.logoUrl"
          alt="Company Logo"
          class="company-logo"
        />
        <h1 v-else class="invoice-title">{{ invoice.sender.name }}</h1>
        <p v-if="!settings?.company?.logoUrl || settings?.company?.logoUrl === '/Logo.png'" class="logo-upload-hint no-print" data-html2canvas-ignore="true">
          * Upload your custom logo in <router-link to="/settings">Settings</router-link>
        </p>
        <p :class="['invoice-status', `status-${invoice.status.toLowerCase()}`]">
          STATUS: {{ invoice.status.toUpperCase() }}
        </p>
      </div>
      <div class="sender-details">
        <p>
          <strong>{{ invoice.sender.name }}</strong>
        </p>
        <p>{{ formatAddress(invoice.sender) }}</p>
        <p>{{ invoice.sender.email }}</p>
      </div>
    </section>

    <section class="invoice-meta-details">
      <div class="client-details">
        <h2>Bill To</h2>
        <p>
          <strong>{{ invoice.client.name }}</strong>
        </p>
        <p>{{ formatAddress(invoice.client) }}</p>
        <p>{{ invoice.client.email }}</p>
      </div>
      <div class="invoice-dates">
        <p><strong>Invoice #:</strong> {{ invoice.invoiceNumber }}</p>
        <p><strong>Issue Date:</strong> {{ formatDate(invoice.issueDate) }}</p>
        <p><strong>Due Date:</strong> {{ formatDate(invoice.dueDate) }}</p>
      </div>
    </section>

    <section class="invoice-items">
      <table class="items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in invoice.items" :key="index">
            <td data-label="Description">
              <span>{{ item.description }}</span>
              <span v-if="invoice.taxRate > 0 && item.taxable === false" style="font-size: 0.7rem; opacity: 0.65; margin-left: 0.25rem; border: 1px solid rgba(128,128,128,0.3); padding: 1px 4px; border-radius: 3px; font-weight: normal; display: inline-block; vertical-align: middle;">No Tax</span>
            </td>
            <td data-label="Qty">
              <span>{{ item.quantity }}</span>
            </td>
            <td data-label="Unit Price">
              <span>{{ formatCurrency(item.price) }}</span>
            </td>
            <td data-label="Total">
              <span>{{ formatCurrency(item.quantity * item.price) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="invoice-summary-and-notes">
      <div class="notes-and-qr">
        <div v-if="invoice.notes" class="invoice-notes">
          <h2>Notes</h2>
          <p>{{ invoice.notes }}</p>
        </div>
        <div
          v-if="(userProfile?.chargesEnabled || invoice?.isSample) && paymentQrImageUrl"
          class="payment-qr-code"
        >
          <a :href="paymentUrl" target="_blank" rel="noopener noreferrer" class="payment-link" style="text-decoration: none; color: inherit; display: inline-block;">
            <h2>{{ userProfile?.chargesEnabled ? 'Scan or click to pay' : 'Scan or click to preview QR pay' }}</h2>
            <div style="display: inline-block;">
              <img :src="paymentQrImageUrl" alt="Pay via ScanGo Invoice" style="display: block;" />
            </div>
            <p style="margin-top: 4px;">{{ userProfile?.chargesEnabled ? 'Pay Online Securely' : 'Sample QR — See How It Works' }}</p>
          </a>
        </div>
        <QrSetupPlaceholder
          v-else-if="showQrSetupHint"
          :status="stripeConnectState"
          :loading="stripeConnectLoading"
          @connect-stripe="$emit('connect-stripe')"
        />
      </div>
      <div class="totals">
        <div class="total-row">
          <span>Subtotal</span>
          <span>{{ formatCurrency(subtotal) }}</span>
        </div>
        <div class="total-row" v-if="discountAmount > 0">
          <span>Discount</span>
          <span>-{{ formatCurrency(discountAmount) }}</span>
        </div>
        <div class="total-row" v-if="invoice.taxRate > 0">
          <span>Tax ({{ invoice.taxRate }}%)</span>
          <span>{{ formatCurrency(taxAmount) }}</span>
        </div>
        <div class="total-row grand-total">
          <span>Total</span>
          <span>{{ formatCurrency(total) }}</span>
        </div>
      </div>
    </section>

    <footer class="promo-footer">
      <p>
        Create your own professional invoices at
        <span class="promo-link">scangoinvoice.com</span>
      </p>
    </footer>
  </div>
</template>

<style scoped>
.invoice-paper {
  background: var(--white-color, #fff);
  border-radius: 12px;
  padding: 2rem 2.5rem 2.5rem 2.5rem;
  box-shadow: var(--shadow-md);
  font-family: 'Poppins', sans-serif;
  color: #333;
  font-size: 16px;
  line-height: 1.6;
  position: relative;
  overflow: hidden;
  max-width: 900px;
  margin: 0 auto;
}

.company-logo {
  display: block;
  max-height: 60px;
  max-width: 180px;
  margin-bottom: 0.5rem;
}

.invoice-main-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #eee;
  padding-bottom: 1.25rem;
  margin-bottom: 1.25rem;
}

.invoice-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color, #111827);
  margin: 0;
}

.invoice-status {
  padding: 0.3rem 0.8rem;
  border-radius: 14px;
  font-size: 0.75em;
  font-weight: 600;
  text-transform: uppercase;
  margin-top: 0.4rem;
  display: inline-block;
  letter-spacing: 0.5px;
}

.status-paid {
  background-color: #d4edda;
  color: #155724;
}
.status-pending {
  background-color: #fff3cd;
  color: #856404;
}
.status-overdue {
  background-color: #f8d7da;
  color: #721c24;
}

.sender-details {
  text-align: right;
  font-size: 0.85em;
}
.sender-details p {
  margin: 0;
}

.invoice-meta-details {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  font-size: 0.85em;
}

.client-details h2,
.invoice-notes h2,
.payment-qr-code h2 {
  font-size: 1.1em;
  font-weight: 600;
  color: var(--text-color, #111827);
  margin-bottom: 0.7rem;
}

.client-details p {
  margin: 0;
}

.invoice-dates {
  text-align: right;
}
.invoice-dates p {
  font-size: 0.95em;
  font-weight: 600;
  margin: 0.3rem 0;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 2rem;
  font-size: 0.85em;
}

.items-table th,
.items-table td {
  padding: 0.8rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.items-table th {
  background-color: #f9f9f9;
  font-weight: 600;
  font-size: 0.75em;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.items-table tr {
  break-inside: avoid;
  page-break-inside: avoid;
}

.items-table td:nth-child(2),
.items-table th:nth-child(2),
.items-table td:nth-child(3),
.items-table th:nth-child(3),
.items-table td:nth-child(4),
.items-table th:nth-child(4) {
  text-align: right;
}

.invoice-summary-and-notes {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  margin-top: 2rem;
  border-top: 2px solid #eee;
  padding-top: 2rem;
  break-inside: avoid;
  page-break-inside: avoid;
}

.notes-and-qr {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.invoice-notes p {
  margin: 0;
  font-size: 0.85em;
  color: #555;
}

.payment-qr-code {
  text-align: center;
  break-inside: avoid;
  page-break-inside: avoid;
}

.payment-qr-code img {
  width: 120px;
  height: 120px;
  max-width: 120px;
  margin-bottom: 0.5rem;
}

.payment-qr-code p {
  font-weight: 600;
  font-size: 0.9em;
  color: var(--primary-color, #4a90e2);
}

.totals {
  width: 100%;
  max-width: 280px;
  align-self: flex-start;
}

.total-row {
  display: flex;
  justify-content: space-between;
  padding: 0.6rem 0;
  font-size: 0.9em;
  font-weight: 600;
}

.total-row.grand-total {
  font-size: 1.4em;
  font-weight: 700;
  color: var(--primary-color, #4a90e2);
  border-top: 2px solid #eee;
  margin-top: 0.6rem;
  padding-top: 0.8rem;
}

.promo-footer {
  text-align: center;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
  font-size: 0.7em;
  color: #888;
}

.promo-link {
  color: var(--primary-color, #4a90e2);
  text-decoration: none;
  font-weight: 600;
}

@media (max-width: 768px) {
  .invoice-summary-and-notes {
    flex-direction: column-reverse;
  }
  .totals {
    max-width: none;
  }
}

/* Responsive Styles for table */
@media (max-width: 768px) {
  .invoice-paper {
    padding: 1.5rem;
  }
  .invoice-main-header,
  .invoice-meta-details {
    flex-direction: column;
    gap: 1.5rem;
  }
  .sender-details,
  .invoice-dates {
    text-align: left;
    width: 100%;
  }
  .items-table thead {
    display: none;
  }
  .items-table tr {
    display: block;
    margin-bottom: 1rem;
    border-bottom: 2px solid #eee;
    padding-bottom: 1rem;
  }
  .items-table tr:last-of-type {
    border-bottom: none;
  }

  .items-table td {
    display: grid;
    grid-template-columns: 100px 1fr;
    gap: 1rem;
    align-items: start;
    padding: 0.4rem 0;
    font-size: 0.9em;
    border-bottom: none;
  }
  .items-table td::before {
    content: attr(data-label);
    font-weight: 700;
    text-align: left;
    grid-column: 1 / 2;
  }
  .items-table td span {
    text-align: right;
    word-break: break-all;
    grid-column: 2 / 3;
  }
}

.logo-upload-hint {
  font-size: 0.72rem;
  color: #64748b;
  font-style: italic;
  margin-top: 4px;
}
.logo-upload-hint a {
  color: #0284c7;
  text-decoration: underline;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
