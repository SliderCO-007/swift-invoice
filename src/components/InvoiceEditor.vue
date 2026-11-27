<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import useUserSettings from '../composables/useUserSettings';
import useInvoices from '../composables/useInvoices';
import { useCustomers } from '../composables/useCustomers';
import { useItems } from '../composables/useItems';
import { useAuth, currentUser as user, userProfile } from '../composables/useAuth.js';
import useStripeConnect from '../composables/useStripeConnect';
import InvoiceTemplate from './InvoiceTemplate.vue';
import InvoiceTemplate2 from './InvoiceTemplate2.vue';
import InvoiceTemplate3 from './InvoiceTemplate3.vue';
import InvoiceTemplate4 from './InvoiceTemplate4.vue';
import InvoiceTemplate5 from './InvoiceTemplate5.vue';
import InvoiceTemplate6 from './InvoiceTemplate6.vue';
import { format, isValid, isBefore, startOfToday } from 'date-fns';
import { enUS } from 'date-fns/locale';
import Logo from './Logo.vue';
import UpgradeModal from './UpgradeModal.vue';
import StripeTrustBadge from './StripeTrustBadge.vue';
import VoiceInvoiceModal from './VoiceInvoiceModal.vue';
import { useMobileNav } from '../composables/useMobileNav';

// --- Composables ---
const { settings, loading: settingsLoading, fetchUserSettings, saveUserSettings } = useUserSettings();
const { createInvoice, getInvoice, updateInvoice } = useInvoices();
const { customers } = useCustomers(); // Automatically fetches and updates based on auth
const { items, fetchItems, stopFetching: stopFetchingItems } = useItems();
const { setFormDirty } = useMobileNav();
 
const { connectStatus, fetchConnectStatus, createConnectAccount, loading: stripeConnectLoading } = useStripeConnect();
const router = useRouter();
const route = useRoute();

// --- Component State ---
const invoiceId = ref(route.params.id);
const invoice = ref(createFreshInvoice());
const selectedCustomer = ref(null);
const showPreview = ref(false);
const isProcessing = ref(false);
const saveError = ref(null);
const showLimitModal = ref(false);
const stripeStatusHaveLoaded = ref(false);
const saveAsDefaultCompany = ref(true);
const isStripeBannerDismissed = ref(localStorage.getItem('swift_invoice_editor_stripe_dismissed') === 'true');
const showVoiceModal = ref(false);
const voicePrefillBanner = ref(null);
let isApplyingVoicePrefill = false;

// Watch for changes to mark form as dirty
watch(invoice, () => {
  setFormDirty(true);
}, { deep: true });

const dismissStripeBanner = () => {
  isStripeBannerDismissed.value = true;
  localStorage.setItem('swift_invoice_editor_stripe_dismissed', 'true');
};

const handleDirectStripeConnect = async () => {
  try {
    await createConnectAccount(route.fullPath || '/invoice/new');
  } catch (err) {
    console.error('Error launching Stripe Connect:', err);
  }
};

const isCompanyIncomplete = computed(() => {
  return !settings.value?.company?.name || !settings.value?.company?.address1;
});

 

// --- Utility Functions ---
function createFreshInvoice() {
  return {
    invoiceNumber: '',
    status: 'pending',
    sender: { name: '', address1: '', address2: '', city: '', state: '', zip: '', email: '' },
    client: { name: '', address1: '', address2: '', city: '', state: '', zip: '', email: '', phone: '' },
    items: [],
    issueDate: new Date(),
    dueDate: new Date(),
    notes: 'Thank you for your business!',
    taxRate: 0,
    discount: 0,
    discountType: 'percentage',
    style: 'corporate',
    primaryColor: '#1a3a52',
    remindersEnabled: true,
    remindersSent: [],
  };
}


// --- Computed Properties ---
const formattedIssueDate = computed({
  get: () => invoice.value.issueDate ? format(new Date(invoice.value.issueDate), 'yyyy-MM-dd', { locale: enUS }) : '',
  set: (val) => { invoice.value.issueDate = val ? new Date(val.replace(/-/g, '/')) : null; },
});

const formattedDueDate = computed({
  get: () => invoice.value.dueDate ? format(new Date(invoice.value.dueDate), 'yyyy-MM-dd', { locale: enUS }) : '',
  set: (val) => { invoice.value.dueDate = val ? new Date(val.replace(/-/g, '/')) : null; },
});

const subtotal = computed(() => (invoice.value.items || []).reduce((acc, item) => acc + (item.quantity || 0) * (item.price || 0), 0));
const taxableSubtotal = computed(() => (invoice.value.items || []).reduce((acc, item) => {
  const isTaxable = item.taxable !== false;
  return acc + (isTaxable ? (item.quantity || 0) * (item.price || 0) : 0);
}, 0));
const discountAmount = computed(() => {
  if (!invoice.value.discount) return 0;
  return invoice.value.discountType === 'percentage'
    ? subtotal.value * (Number(invoice.value.discount) / 100)
    : Number(invoice.value.discount);
});
const taxAmount = computed(() => {
  const rate = Number(invoice.value.taxRate) || 0;
  if (rate === 0) return 0;
  const sub = subtotal.value;
  if (sub === 0) return 0;
  const ratio = taxableSubtotal.value / sub;
  const postDiscountTaxableSubtotal = taxableSubtotal.value - (discountAmount.value * ratio);
  return Math.max(0, postDiscountTaxableSubtotal) * (rate / 100);
});
const total = computed(() => subtotal.value - discountAmount.value + taxAmount.value);
const previewStatus = computed(() => {
  const raw = (invoice.value.status || 'pending').toLowerCase();
  if (raw === 'paid') return 'Paid';
  if (raw === 'pending' || raw === 'sent' || raw === 'overdue') {
    const dueObj = invoice.value.dueDate ? new Date(invoice.value.dueDate) : null;
    if (raw === 'overdue' || (dueObj && isValid(dueObj) && isBefore(dueObj, startOfToday()))) {
      return 'Overdue';
    }
    return 'Pending';
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1);
});
const itemDescriptions = computed(() => items.value.filter(i => i.type !== 'expense-category' && i.description).map(i => i.description));

// --- Methods ---
const addItem = () => invoice.value.items.push({ description: '', quantity: 1, price: 0, taxable: true });
const removeItem = (index) => invoice.value.items.splice(index, 1);

const saveInvoice = async () => {
  isProcessing.value = true;
  saveError.value = null;

  const invoiceData = { ...invoice.value, subtotal: subtotal.value, discountAmount: discountAmount.value, taxAmount: taxAmount.value, total: total.value };

  try {
    const finalInvoiceId = invoiceId.value === 'new' 
      ? await createInvoice(invoiceData, user.value.uid) 
      : (await updateInvoice(invoiceId.value, invoiceData, user.value.uid), invoiceId.value);
      
    // Auto-save user settings as background enrichment if checkbox is active
    if (saveAsDefaultCompany.value && invoice.value.sender && user.value) {
      try {
        await saveUserSettings({
          ...settings.value,
          company: {
            ...settings.value?.company,
            name: invoice.value.sender.name || '',
            email: invoice.value.sender.email || '',
            address1: invoice.value.sender.address1 || '',
            address2: invoice.value.sender.address2 || '',
            city: invoice.value.sender.city || '',
            state: invoice.value.sender.state || '',
            zip: invoice.value.sender.zip || ''
          }
        });
      } catch (profileErr) {
        console.warn("Progressive profile auto-save encountered a minor issue:", profileErr);
      }
    }

    setFormDirty(false);
    router.push({ name: 'InvoiceView', params: { id: finalInvoiceId }, query: invoice.value.isSample ? { sampleTest: 'true' } : {} });
  } catch (error) {
    console.error("Failed to save invoice:", error);
    saveError.value = error.message || 'An unexpected error occurred.';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (error.message && (error.message.includes('limit reached') || error.message.includes('free plan') || error.message.includes('3 invoices'))) {
      showLimitModal.value = true;
    }
  } finally {
    isProcessing.value = false;
  }
};

 	

const handleDescriptionUpdate = (item, newDescription) => {
  item.description = newDescription || '';
  const foundItem = items.value.find(i => i.description === newDescription);
  if (foundItem) item.price = foundItem.price;
};

const applyInvoicePrefill = (prefill) => {
  if (!prefill) return;
  isApplyingVoicePrefill = true;

  try {
    // 1. Check if prefill matched an existing customer ID or name
    let matchedCustomerObj = null;
    if (prefill.matchedCustomerId && customers.value?.length) {
      matchedCustomerObj = customers.value.find(c => c.id === prefill.matchedCustomerId) || null;
    }
    if (!matchedCustomerObj && prefill.client?.name && customers.value?.length) {
      const targetLower = prefill.client.name.toLowerCase().trim();
      matchedCustomerObj = customers.value.find(c => (c.name || '').toLowerCase().trim() === targetLower) || null;
    }

    if (matchedCustomerObj) {
      selectedCustomer.value = matchedCustomerObj;
    } else {
      selectedCustomer.value = null;
    }

    if (prefill.client) {
      const mergedClient = {
        ...createFreshInvoice().client,
        ...(matchedCustomerObj || {}),
      };
      Object.keys(prefill.client).forEach((key) => {
        if (prefill.client[key]) {
          mergedClient[key] = prefill.client[key];
        }
      });
      invoice.value.client = mergedClient;
    }

    if (prefill.items?.length) {
      invoice.value.items = prefill.items.map(item => ({
        description: item.description || '',
        quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
        price: Number(item.price) >= 0 ? Number(item.price) : 0,
        taxable: item.taxable !== false
      }));
    }

    if (prefill.issueDate) {
      const parsedIssue = new Date(String(prefill.issueDate).replace(/-/g, '/'));
      if (isValid(parsedIssue)) invoice.value.issueDate = parsedIssue;
    }
    if (prefill.dueDate) {
      const parsedDue = new Date(String(prefill.dueDate).replace(/-/g, '/'));
      if (isValid(parsedDue)) invoice.value.dueDate = parsedDue;
    }
    if (typeof prefill.taxRate === 'number' && !isNaN(prefill.taxRate)) {
      invoice.value.taxRate = prefill.taxRate;
    }
    if (typeof prefill.discount === 'number' && !isNaN(prefill.discount)) {
      invoice.value.discount = prefill.discount;
    }
    if (prefill.discountType === 'percentage' || prefill.discountType === 'flat') {
      invoice.value.discountType = prefill.discountType;
    }
    if (prefill.status === 'estimate' || prefill.status === 'pending') {
      invoice.value.status = prefill.status;
    }
    if (prefill.notes) {
      invoice.value.notes = prefill.notes;
    }

    if (prefill.rawTranscript || prefill.summary) {
      voicePrefillBanner.value = {
        summary: prefill.summary || 'Invoice fields populated from your voice command.',
        transcript: prefill.rawTranscript || '',
        matchedCustomer: !!matchedCustomerObj || !!prefill.matchedCustomerId,
        clientName: invoice.value.client?.name || '',
        itemCount: invoice.value.items?.length || 0
      };
    }
  } finally {
    setTimeout(() => {
      isApplyingVoicePrefill = false;
    }, 0);
  }
};

const handleVoiceParsed = (parsedPayload) => {
  invoice.value.isSample = false;
  applyInvoicePrefill(parsedPayload);
};

// --- Initialization Logic ---
const initializeInvoice = async () => {
  const id = route.params.id;

  await fetchUserSettings();
  fetchItems(); // Manually fetch items for the current user

  if (id && id !== 'new') {
    // EDIT MODE
    invoiceId.value = id;
    const existingInvoice = await getInvoice(id);
    if (existingInvoice) {
      invoice.value = existingInvoice;
      // Ensure Firestore Timestamps are converted to JS Date objects
      if (invoice.value.issueDate?.toDate) invoice.value.issueDate = invoice.value.issueDate.toDate();
      if (invoice.value.dueDate?.toDate) invoice.value.dueDate = invoice.value.dueDate.toDate();
      if (invoice.value.items) {
        invoice.value.items.forEach(item => {
          if (item.taxable === undefined) item.taxable = true;
        });
      }
    }
  } else {
    // NEW INVOICE MODE
    invoiceId.value = 'new';
    invoice.value = createFreshInvoice(); // Start with a clean slate

    const currentMonthKey = new Date().toISOString().slice(0, 7);
    const isCurrentMonth = userProfile.value?.invoiceCountMonth === currentMonthKey;
    const currentMonthCount = isCurrentMonth ? (userProfile.value?.invoiceCount || 0) : 0;
    if (userProfile.value?.subscriptionStatus === 'free' && currentMonthCount >= 3) {
      showLimitModal.value = true;
    }

    if (settings.value) {
      invoice.value.sender = { ...invoice.value.sender, ...(settings.value.company || {}) };
      invoice.value.taxRate = settings.value.taxRate || 0;
      invoice.value.discount = settings.value.defaultDiscount || 0;
      invoice.value.discountType = settings.value.defaultDiscountType || 'percentage';
      invoice.value.notes = settings.value.defaultNotes || invoice.value.notes;
      invoice.value.style = settings.value.defaultStyle || invoice.value.style;
      invoice.value.primaryColor = settings.value.company?.primaryColor || '#1a3a52';
    }

    // Progressive Auto-Fallback for Google / Auth Profile
    if (!invoice.value.sender.name && user.value) {
      const displayName = userProfile.value?.name || user.value.displayName || (user.value.email ? user.value.email.split('@')[0] : '');
      if (displayName) {
        // Formulate smart business name for personal Gmail/OAuth users
        const formattedName = displayName.trim();
        invoice.value.sender.name = formattedName.toLowerCase().includes('services') || formattedName.toLowerCase().includes('consulting') || formattedName.toLowerCase().includes('inc') || formattedName.toLowerCase().includes('llc')
          ? formattedName
          : `${formattedName} Services`;
      }
    }
    if (!invoice.value.sender.email && user.value?.email) {
      invoice.value.sender.email = user.value.email;
    }

    // Invoice bridge: check for project or voice prefill data passed via router state
    const prefill = history.state?.invoicePrefill;
    if (prefill) {
      applyInvoicePrefill(prefill);
    } else if (route.query.voice === 'true') {
      showVoiceModal.value = true;
    } else if (route.query.sample === 'true') {
      invoice.value.isSample = true;
      const selfName = userProfile.value?.name || user.value?.displayName || (user.value?.email ? user.value.email.split('@')[0] : 'Valued Client');
      invoice.value.client.name = `${selfName} (Sample — Sent to Yourself)`;
      invoice.value.client.email = user.value?.email || '';
      invoice.value.client.phone = userProfile.value?.phone || settings.value?.company?.phone || '';
      invoice.value.items = [
        { description: 'Consultation & Project Discovery (Sample Item)', quantity: 2, price: 125, taxable: false },
        { description: 'On-Site Materials & Setup (Sample Item)', quantity: 1, price: 85, taxable: true }
      ];
      invoice.value.notes = 'Thank you for your business! Try scanning or clicking the sample QR code on this invoice to see how instant online payments work.';
      if (true) {
    }
    }

    if (!invoice.value.items.length) {
      addItem(); // Always start with one item line
    }
  }
};

// --- Watchers & Lifecycle ---
watch(user, async (newUser) => {
  if (newUser) {
    initializeInvoice();
    
    // Fetch Stripe Connect status when user becomes defined/authenticated
    stripeStatusHaveLoaded.value = false;
    try {
      await fetchConnectStatus();
    } catch (err) {
      console.error("Error loading Stripe status:", err);
    } finally {
      stripeStatusHaveLoaded.value = true;
    }
  }
}, { immediate: true });

watch(selectedCustomer, (newCustomer) => {
  if (isApplyingVoicePrefill) return;
  if (newCustomer) {
    invoice.value.client = { ...createFreshInvoice().client, ...newCustomer };
  } else {
    invoice.value.client = createFreshInvoice().client;
  }
});

watch(() => route.query.voiceRun, () => {
  if (history.state?.invoicePrefill) {
    invoice.value.isSample = false;
    applyInvoicePrefill(history.state.invoicePrefill);
  }
});

const openDatePicker = (event) => {
  const element = event.currentTarget || event.target;
  if (!element) return;
  const input = element.querySelector('input[type="date"]') || element.closest('.v-text-field')?.querySelector('input[type="date"]') || element;
  if (input && input.tagName === 'INPUT' && input.type === 'date') {
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch (err) {
        console.warn("showPicker failed, fallback to click:", err);
        try {
          input.click();
        } catch (e) {}
      }
    } else {
      try {
        input.click();
      } catch (e) {}
    }
  }
};

onUnmounted(() => {
  setFormDirty(false);
  stopFetchingItems(); // Clean up item listener when component is destroyed
});
</script>

<template>
  <div class="editor-container">
    <UpgradeModal v-model="showLimitModal" />
    <VoiceInvoiceModal v-model="showVoiceModal" @parsed="handleVoiceParsed" />
    <div class="editor-form-card">
      <header class="editor-header">
        <h1>{{ invoice.isSample ? 'Test Drive: Send Your First Invoice to Yourself' : (invoiceId === 'new' ? 'Create Invoice' : `Invoice #${invoice.invoiceNumber}`) }}</h1>
        <div class="editor-header-actions">
          <v-btn
            @click="showVoiceModal = true"
            color="#0d9488"
            variant="flat"
            prepend-icon="mdi-microphone"
            class="text-white text-none font-weight-bold voice-invoice-header-btn"
          >
            Voice Invoice
          </v-btn>
          <v-btn :to="{ name: 'Dashboard' }" color="white" variant="flat" class="text-indigo-darken-4 font-weight-bold">Back to Dashboard</v-btn>
        </div>
      </header>

      <!-- Voice Invoice AI Prefill Review Banner -->
      <div v-if="voicePrefillBanner" class="voice-prefill-banner mb-6 rounded-xl">
        <div class="voice-prefill-inner">
          <div class="voice-prefill-body">
            <div class="voice-prefill-title-row">
              <div class="voice-prefill-icon">
                <v-icon icon="mdi-microphone-message" color="#2dd4bf" size="22"></v-icon>
              </div>
              <span class="voice-prefill-title">Voice Invoice Populated — Review Below</span>
              <span v-if="voicePrefillBanner.matchedCustomer" class="matched-customer-badge">
                <v-icon icon="mdi-check-decagram" size="14" class="mr-1"></v-icon>
                Matched Saved Customer
              </span>
            </div>
            <p class="voice-prefill-summary">{{ voicePrefillBanner.summary }}</p>
            <p v-if="voicePrefillBanner.transcript" class="voice-prefill-quote">
              “{{ voicePrefillBanner.transcript }}”
            </p>
          </div>
          <div class="voice-prefill-actions">
            <v-btn
              size="small"
              variant="tonal"
              color="teal-accent-2"
              prepend-icon="mdi-microphone"
              class="text-none font-weight-bold"
              @click="showVoiceModal = true"
            >
              Speak Again
            </v-btn>
            <v-btn
              icon="mdi-close"
              size="small"
              variant="text"
              color="grey-lighten-1"
              @click="voicePrefillBanner = null"
              title="Dismiss banner"
            ></v-btn>
          </div>
        </div>
      </div>

      <!-- Sample "Send to Yourself" Guided Banner -->
      <div v-if="invoice.isSample" class="sample-test-drive-banner mb-6 rounded-xl">
        <div class="sample-banner-inner">
          <div class="sample-banner-body">
            <div class="sample-header-row">
              <div class="sample-icon-wrap">
                <v-icon color="#2dd4bf" size="24">mdi-rocket-launch-outline</v-icon>
              </div>
              <div class="sample-title-row">
                <span class="sample-banner-title">60-Second Test Drive: Send This Sample Invoice to Yourself!</span>
                <v-chip color="teal-accent-3" size="x-small" variant="flat" class="font-weight-bold flex-shrink-0">100% Risk-Free</v-chip>
              </div>
            </div>
            <p class="sample-banner-desc">
              We pre-filled your email (<strong class="text-white sample-email-break">{{ invoice.client.email || 'your inbox' }}</strong>) as the client, added two sample items, and included a <strong>Sample QR Code</strong>. Click <strong>Save &amp; Preview to Send</strong> to email it to yourself—and you can clear this test with 1 click afterward so it doesn't count against your 3 free monthly invoices!
            </p>
          </div>
          <div class="sample-banner-actions">
            <v-btn
              @click="saveInvoice"
              :loading="isProcessing"
              color="teal-accent-4"
              variant="flat"
              size="default"
              class="text-white text-none font-weight-bold rounded-lg sample-cta-btn"
              prepend-icon="mdi-send-check-outline"
            >
              Save &amp; Preview to Send
            </v-btn>
          </div>
        </div>
      </div>

      <!-- Stripe Connect Tip Alert for Authenticated Users (Dismissable & Non-blocking) -->
      <div
        v-if="user && !connectStatus.chargesEnabled && !settingsLoading && stripeStatusHaveLoaded && !isStripeBannerDismissed"
        class="stripe-tip-card mb-6 rounded-xl"
      >
        <div class="stripe-tip-inner">
          <div class="stripe-tip-body">
            <div class="stripe-tip-header">
              <div class="tip-icon-bg">
                <v-icon color="#635bff" size="22">mdi-qrcode-scan</v-icon>
              </div>
              <div class="stripe-tip-title-row">
                <span class="font-weight-bold text-white text-subtitle-1">
                  {{ connectStatus.connected ? 'Finish Stripe Verification for QR Codes' : 'Enable Scan-to-Pay QR Codes' }}
                </span>
                <span class="optional-pill text-caption">
                  {{ connectStatus.connected ? 'Pending Verification' : 'QR Codes Hidden' }}
                </span>
              </div>
            </div>
            <p class="text-body-2 text-grey-lighten-1 mb-3 mt-2 stripe-tip-desc">
              <template v-if="connectStatus.connected">
                Your Stripe setup isn't finished yet, so <strong>Scan-to-Pay QR codes are hidden on your invoices and PDFs</strong> until verification is complete. Finish in Stripe to activate instant online payments:
              </template>
              <template v-else>
                You can create &amp; send this invoice right now, but <strong>no Scan-to-Pay QR code will appear on the invoice or PDF</strong> until you connect a Stripe payment account. Set up in 2 minutes to unlock instant online payments:
              </template>
            </p>
            <StripeTrustBadge :company-name="invoice.sender?.name || settings?.company?.name" />
          </div>

          <div class="stripe-tip-actions">
            <v-btn 
              @click="handleDirectStripeConnect"
              :loading="stripeConnectLoading"
              color="#635bff" 
              variant="flat" 
              size="default"
              prepend-icon="mdi-credit-card-outline"
              class="text-none font-weight-bold rounded-lg px-4 stripe-connect-cta-btn"
            >
              {{ connectStatus.connected ? 'Finish Stripe Verification' : 'Connect Stripe for QR Codes' }}
            </v-btn>
            <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              color="grey-lighten-1"
              class="stripe-dismiss-btn"
              @click="dismissStripeBanner"
              title="Dismiss tip"
            ></v-btn>
          </div>
        </div>
      </div>

      <div v-if="saveError" class="error-container">
        <v-alert type="error" dense outlined closable @click:close="saveError = null">{{ saveError }}</v-alert>
      </div>

      <div v-if="invoice" class="invoice-form-content">
        <!-- Progressive Profile Enrichment Banner for incomplete company setups -->
        <div v-if="isCompanyIncomplete" class="enrichment-banner mb-6">
          <div class="enrichment-content">
            <div class="enrichment-header">
              <span class="enrichment-chip">✨ Progressive Profile</span>
              <span class="enrichment-desc">Your profile details are pre-filled below. Edit as you draft your invoice!</span>
            </div>
            <div class="enrichment-toggle mt-2">
              <label class="save-default-checkbox">
                <input type="checkbox" v-model="saveAsDefaultCompany" />
                <span>Save business details as default profile for future invoices</span>
              </label>
            </div>
          </div>
        </div>

        <div class="form-section responsive-grid">
          <div class="from-fields">
            <h3 class="mb-2">From</h3>
            <v-text-field density="comfortable" class="mb-2" label="Your Name/Company" v-model="invoice.sender.name" variant="solo"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Your Email" v-model="invoice.sender.email" variant="solo" type="email"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Address Line 1" v-model="invoice.sender.address1" variant="solo"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Address Line 2 (Optional)" v-model="invoice.sender.address2" variant="solo"></v-text-field>
            <div class="address-grid-city-state">
              <v-text-field density="comfortable" label="City" v-model="invoice.sender.city" variant="solo"></v-text-field>
              <v-text-field density="comfortable" label="State" v-model="invoice.sender.state" variant="solo"></v-text-field>
            </div>
            <v-text-field density="comfortable" label="Zip Code" v-model="invoice.sender.zip" variant="solo"></v-text-field>
          </div>
          <div>
            <h3 class="mb-2">To</h3>
            <v-autocomplete
              v-model="selectedCustomer"
              :items="customers"
              item-title="name"
              return-object
              label="Select a Customer"
              variant="solo"
              class="mb-4"
              clearable
            >
              <template v-slot:no-data>
                <v-list-item>
                  <v-list-item-title>No customers found. <router-link to="/customers">Add one?</router-link></v-list-item-title>
                </v-list-item>
              </template>
            </v-autocomplete>
            <v-text-field density="comfortable" class="mb-2" label="Client's Name" v-model="invoice.client.name" variant="solo" required></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Client's Email" v-model="invoice.client.email" variant="solo" required type="email"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Client's Phone" v-model="invoice.client.phone" variant="solo"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Address Line 1" v-model="invoice.client.address1" variant="solo"></v-text-field>
            <v-text-field density="comfortable" class="mb-2" label="Address Line 2 (Optional)" v-model="invoice.client.address2" variant="solo"></v-text-field>
            <div class="address-grid-city-state">
              <v-text-field density="comfortable" label="City" v-model="invoice.client.city" variant="solo"></v-text-field>
              <v-text-field density="comfortable" label="State" v-model="invoice.client.state" variant="solo"></v-text-field>
            </div>
            <v-text-field density="comfortable" label="Zip Code" v-model="invoice.client.zip" variant="solo"></v-text-field>
          </div>
        </div>

        <div class="form-section responsive-grid">
          <div>
            <v-text-field label="Issue Date" type="date" v-model="formattedIssueDate" variant="solo" density="comfortable" @click="openDatePicker" @focus="openDatePicker"></v-text-field>
          </div>
          <div>
            <v-text-field label="Due Date" type="date" v-model="formattedDueDate" variant="solo" density="comfortable" @click="openDatePicker" @focus="openDatePicker"></v-text-field>
          </div>
        </div>

        <div class="form-section">
          <h3>Items</h3>
          <div v-for="(item, index) in invoice.items" :key="index" class="item-row">
            <v-row align="center">
              <v-col cols="12" md="5">
                <v-combobox v-model="item.description" :items="itemDescriptions" label="Select or type to add an item" variant="solo" density="comfortable" hide-details="auto" @update:model-value="(desc) => handleDescriptionUpdate(item, desc)" clearable>
                  <template v-slot:no-data><v-list-item><v-list-item-title>No items found. <router-link to="/items">Add one?</router-link></v-list-item-title></v-list-item></template>
                </v-combobox>
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-text-field type="number" label="Quantity" v-model.number="item.quantity" density="comfortable" variant="solo" hide-details="auto"></v-text-field>
              </v-col>
              <v-col cols="12" sm="6" md="2">
                <v-text-field type="number" label="Price" prefix="$" v-model.number="item.price" density="comfortable" variant="solo" hide-details="auto"></v-text-field>
              </v-col>
              <v-col cols="6" md="2" class="d-flex align-center justify-start justify-md-center">
                <v-checkbox v-model="item.taxable" label="Tax" color="primary" density="comfortable" hide-details class="mt-0"></v-checkbox>
              </v-col>
              <v-col cols="6" md="1" class="d-flex align-center justify-end justify-md-center">
                <v-btn icon @click="removeItem(index)" variant="text" color="red-lighten-2" title="Remove item">
                  <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="currentColor"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z"/></svg>
                </v-btn>
              </v-col>
            </v-row>
          </div>
          <v-btn @click="addItem" color="primary" variant="tonal" class="mt-4" block>+ Add New Item</v-btn>
        </div>

        <div class="form-section responsive-grid">
          <div>
            <h3>Invoice Status</h3>
            <v-radio-group v-model="invoice.status" inline><v-radio label="Pending" value="pending"></v-radio><v-radio label="Estimate" value="estimate"></v-radio></v-radio-group>
          </div>
          <div>
            <h3>Invoice Style</h3>
            <v-radio-group v-model="invoice.style" inline><v-radio label="Classic" value="classic"></v-radio><v-radio label="Modern" value="modern"></v-radio><v-radio label="Corporate" value="corporate"></v-radio><v-radio label="Solid" value="solid"></v-radio><v-radio label="Creative Sidebar" value="creative"></v-radio><v-radio label="Tech Grid" value="tech"></v-radio></v-radio-group>
            
            <div v-if="['corporate', 'solid', 'creative', 'tech'].includes(invoice.style)" class="custom-color-picker mt-2">
              <label class="color-label">Theme Color</label>
              <div class="color-input-wrapper">
                <input type="color" v-model="invoice.primaryColor" class="color-picker" />
                <span class="color-hex">{{ invoice.primaryColor }}</span>
              </div>
            </div>
          </div>
        </div>


        <div class="form-section responsive-grid">
          <div>
            <v-textarea label="Notes" v-model="invoice.notes" variant="solo"></v-textarea>
            
            <div class="reminders-toggle-box">
              <div class="reminders-header">
                <div class="reminders-title-group">
                  <div class="reminders-title">
                    <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="#818cf8" class="mr-2 icon-bell">
                      <path d="M0 0h24v24H0V0z" fill="none"/>
                      <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/>
                    </svg>
                    <span>Automated Payment Reminders</span>
                    <v-chip v-if="userProfile?.subscriptionStatus !== 'active'" color="amber" size="x-small" variant="flat" class="ml-2 font-weight-bold">PRO</v-chip>
                  </div>
                  <p class="reminders-desc">
                    {{ userProfile?.subscriptionStatus === 'active' 
                        ? 'Sends automated email reminders 3 days before, on due date, and 7 days overdue.' 
                        : 'Upgrade to Pro to enable automated payment reminders for this invoice.' }}
                  </p>
                </div>
                
                <div class="reminders-action">
                  <v-switch 
                    v-if="userProfile?.subscriptionStatus === 'active'" 
                    v-model="invoice.remindersEnabled" 
                    color="indigo-lighten-1" 
                    hide-details 
                    density="compact"
                  ></v-switch>
                  <v-btn 
                    v-else 
                    size="small" 
                    variant="tonal" 
                    color="indigo-lighten-2" 
                    @click="showLimitModal = true"
                    class="unlock-pro-btn"
                  >
                    Unlock Pro
                  </v-btn>
                </div>
              </div>

              <div v-if="userProfile?.subscriptionStatus === 'active' && invoice.remindersEnabled" class="reminders-schedule-pills">
                <span class="schedule-pill">
                  <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" fill="#818cf8" class="mr-1"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                  3 days before due
                </span>
                <span class="schedule-pill">
                  <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" fill="#34d399" class="mr-1"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                  On due date
                </span>
                <span class="schedule-pill">
                  <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" fill="#fb7185" class="mr-1"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
                  7 days overdue
                </span>
              </div>
            </div>
          </div>
          <div>
            <v-row>
              <v-col cols="6"><v-text-field label="Discount" type="number" v-model.number="invoice.discount" variant="solo" density="comfortable"></v-text-field></v-col>
              <v-col cols="6"><v-select label="Type" :items="[{title: '%', value: 'percentage'}, {title: '$', value: 'flat'}]" v-model="invoice.discountType" variant="solo" density="comfortable"></v-select></v-col>
            </v-row>
            <v-text-field label="Tax Rate (%)" type="number" v-model.number="invoice.taxRate" variant="solo" density="comfortable"></v-text-field>
            <div class="totals-summary">
              <p>Subtotal: <span>${{ subtotal.toFixed(2) }}</span></p>
              <p v-if="discountAmount > 0">Discount: <span>-${{ discountAmount.toFixed(2) }}</span></p>
              <p>Tax: <span>${{ taxAmount.toFixed(2) }}</span></p>
              <p class="font-weight-bold">Total: <span class="font-weight-bold">${{ total.toFixed(2) }}</span></p>
            </div>
          </div>
        </div>

        <!-- Mobile Sticky Action Bar for One-Handed Quick Save / Preview -->
        <div class="mobile-editor-sticky-bar d-md-none">
          <v-btn 
            @click="showPreview = true" 
            variant="tonal" 
            color="secondary" 
            rounded="lg"
            size="large"
            class="mobile-action-btn flex-grow-1"
          >
            <v-icon start class="mr-1">mdi-eye-outline</v-icon>
            Preview
          </v-btn>
          <v-btn 
            @click="saveInvoice" 
            :loading="isProcessing" 
            color="primary" 
            variant="flat"
            rounded="lg"
            size="large"
            class="mobile-action-btn flex-grow-1 font-weight-bold"
            elevation="3"
          >
            <v-icon start class="mr-1">mdi-content-save-outline</v-icon>
            {{ isProcessing ? 'Saving...' : (invoice.isSample ? 'Save & Preview' : 'Save') }}
          </v-btn>
        </div>

        <footer class="editor-footer d-none d-md-flex">
          <v-btn @click="showPreview = true" color="secondary">Preview Invoice</v-btn>
          <v-btn @click="saveInvoice" :loading="isProcessing" color="primary">{{ isProcessing ? 'Saving...' : (invoice.isSample ? 'Save & Preview to Send to Myself' : 'Save Invoice') }}</v-btn>
        </footer>
      </div>
    </div>

    <v-dialog v-model="showPreview" fullscreen transition="dialog-bottom-transition">
      <v-card style="background: #111d2f; color: #f1f5f9;">
        <v-toolbar dark color="primary">
          <v-btn icon dark @click="showPreview = false"><svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="currentColor"><path d="M0 0h24v24H0z" fill="none"/><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></v-btn>
          <v-toolbar-title>Invoice Preview</v-toolbar-title>
        </v-toolbar>
        
        <div v-if="!settings?.company?.logoUrl || settings?.company?.logoUrl === '/Logo.png'" class="logo-preview-banner no-print" data-html2canvas-ignore="true">
          <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="#4facfe" class="banner-hint-icon">
            <path d="M0 0h24v24H0V0z" fill="none"/>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
          </svg>
          <span class="preview-hint-text">💡 <em>Tip: You can upload your custom business logo anytime in <router-link to="/settings" class="hint-settings-link">Settings</router-link>.</em></span>
        </div>

        <div class="preview-content">
          <InvoiceTemplate
            v-if="invoice.style === 'classic'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
          <InvoiceTemplate2
            v-else-if="invoice.style === 'modern'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
          <InvoiceTemplate3
            v-else-if="invoice.style === 'corporate'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
          <InvoiceTemplate4
            v-else-if="invoice.style === 'solid'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
          <InvoiceTemplate5
            v-else-if="invoice.style === 'creative'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
          <InvoiceTemplate6
            v-else-if="invoice.style === 'tech'"
            :invoice="{...invoice, status: previewStatus, invoiceNumber: invoice.invoiceNumber || '000001', subtotal, discountAmount, taxAmount, total}"
            :settings="settings"
            :userProfile="userProfile"
            :showQrSetupHint="Boolean(user && !connectStatus.chargesEnabled && stripeStatusHaveLoaded && !invoice.isSample)"
            :stripeConnectState="connectStatus.invalidAccount ? 'invalid_account' : (connectStatus.connected ? 'pending_verification' : 'not_connected')"
            :stripeConnectLoading="stripeConnectLoading"
            @connect-stripe="handleDirectStripeConnect"
          />
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.editor-container { padding: 2rem; background-color: #111d2f; min-height: 100vh; color: #f1f5f9; }
.editor-form-card { background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); backdrop-filter: blur(16px); border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.4); padding: 2rem; max-width: 1200px; margin: 0 auto; color: #f1f5f9; }
.editor-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid rgba(255,255,255,0.1); padding-bottom: 1.5rem; margin-bottom: 2rem; }
.editor-header h1 { font-size: 1.8rem; font-weight: 700; color: #fff; }
.form-section { margin-bottom: 2rem; }
.form-section h3 { font-size: 1.1rem; font-weight: 600; margin-bottom: 1rem; color: #fff; }
.responsive-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
.address-grid-city-state { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.item-row { margin-bottom: 1rem; }
.editor-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; border-top: 2px solid rgba(255,255,255,0.1); padding-top: 1.5rem; }
.preview-content { background: #111d2f; padding: 2rem; height: 100%; overflow-y: auto; }
.totals-summary { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); }
.totals-summary p { display: flex; justify-content: space-between; margin: 0.5rem 0; color: #e2e8f0; }
.error-container { padding: 1rem 0; }

.custom-color-picker { margin-top: 1rem; }
.color-label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #e2e8f0; font-size: 0.875rem; }
.color-input-wrapper { display: flex; align-items: center; gap: 1rem; background: rgba(255, 255, 255, 0.05); padding: 0.5rem 1rem; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); width: cover; display: inline-flex; }
.color-picker { width: 40px; height: 40px; border: none; cursor: pointer; background: transparent; padding: 0; border-radius: 4px; overflow: hidden; }
.color-picker::-webkit-color-swatch-wrapper { padding: 0; }
.color-picker::-webkit-color-swatch { border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; }
.color-hex { font-family: monospace; font-size: 1.1rem; color: #fff; }

.stripe-warning-banner {
  background: rgba(245, 158, 11, 0.04);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(12px);
  text-align: left;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
}

.banner-text-wrapper {
  display: flex;
  align-items: flex-start;
  text-align: left;
}

.banner-icon {
  margin-top: 0.15rem;
  font-size: 28px;
}

.banner-text {
  display: flex;
  flex-direction: column;
}

.banner-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.25rem;
}

.banner-desc {
  font-size: 0.95rem;
  color: #94a3b8;
  margin: 0;
  line-height: 1.4;
}

.connect-btn-banner {
  text-transform: none;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

/* Reminders Toggle Box Glassmorphism & High-Contrast Typography */
.reminders-toggle-box {
  margin-top: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.25rem;
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease-in-out;
}

.reminders-toggle-box:hover {
  border-color: rgba(129, 140, 248, 0.3);
  background: rgba(255, 255, 255, 0.04);
}

.reminders-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.reminders-title-group {
  flex: 1;
  min-width: 0;
}

.reminders-title {
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  font-weight: 700;
  color: #f8fafc;
  margin-bottom: 0.35rem;
  flex-wrap: wrap;
}

.reminders-desc {
  font-size: 0.85rem;
  color: #cbd5e1;
  margin: 0;
  line-height: 1.4;
}

.reminders-action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding-top: 0.15rem;
}

.unlock-pro-btn {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
}

.reminders-schedule-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.85rem;
  padding-top: 0.85rem;
  border-top: 1px dashed rgba(255, 255, 255, 0.1);
}

.schedule-pill {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 500;
  color: #e2e8f0;
}

@media (max-width: 600px) {
  .reminders-header {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .reminders-action {
    align-self: flex-start;
  }
}

:deep(.v-list) { background: #fff !important; color: #1e293b !important; }
:deep(.v-list-item) { color: #1e293b !important; }

@media (max-width: 768px) {
  .editor-container, .editor-form-card { padding: 1rem; }
  .editor-header { flex-direction: column; align-items: flex-start; gap: 1rem; }
  .responsive-grid { grid-template-columns: 1fr; }
  .from-.fields { display: none; } 
  .editor-footer { flex-direction: column; gap: 0.5rem; }
  .editor-footer .v-btn { width: 100%; margin: 0.25rem 0; }
  
  /* Warning banner mobile adjustments */
  .stripe-warning-banner {
    padding: 1.25rem;
  }
  .banner-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1.25rem;
  }
  .banner-text-wrapper {
    align-items: flex-start;
  }
  .banner-icon {
    font-size: 24px;
    margin-right: 0.5rem !important;
  }
  .connect-btn-banner {
    width: 100%;
  }
}

/* Progressive Profile Enrichment Banner */
.enrichment-banner {
  background: rgba(79, 172, 254, 0.08);
  border: 1px solid rgba(79, 172, 254, 0.25);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.enrichment-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.enrichment-chip {
  font-size: 0.75rem;
  font-weight: 700;
  color: #00f2fe;
  background: rgba(0, 242, 254, 0.15);
  padding: 3px 10px;
  border-radius: 20px;
  letter-spacing: 0.5px;
}

.enrichment-desc {
  font-size: 0.88rem;
  color: #cbd5e1;
}

.save-default-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #94a3b8;
  cursor: pointer;
  user-select: none;
}

.save-default-checkbox input[type="checkbox"] {
  accent-color: #4facfe;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* Logo Preview Banner */
.logo-preview-banner {
  background: rgba(79, 172, 254, 0.1);
  border-bottom: 1px solid rgba(79, 172, 254, 0.2);
  padding: 0.65rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #e2e8f0;
}

.hint-settings-link {
  color: #00f2fe;
  text-decoration: underline;
  font-weight: 600;
}

.hint-settings-link:hover {
  color: #38bdf8;
}

.stripe-tip-card {
  position: relative;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(99, 91, 255, 0.3);
  backdrop-filter: blur(12px);
  padding: 1.25rem;
  box-sizing: border-box;
  max-width: 100%;
  overflow: hidden;
}

.stripe-tip-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
}

.stripe-tip-body {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.stripe-tip-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.stripe-tip-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;
}

.stripe-tip-desc {
  line-height: 1.5;
  color: #e2e8f0 !important;
  overflow-wrap: break-word;
  word-break: break-word;
}

.stripe-tip-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.tip-icon-bg {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(99, 91, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.optional-pill {
  background: rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  font-size: 0.7rem;
  padding: 2px 7px;
  border-radius: 6px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .stripe-tip-card {
    padding: 1.15rem;
  }
  .stripe-tip-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  .stripe-tip-header {
    padding-right: 2.25rem;
  }
  .stripe-tip-actions {
    width: 100%;
  }
  .stripe-connect-cta-btn {
    width: 100%;
    min-height: 44px;
  }
  .stripe-dismiss-btn {
    position: absolute !important;
    top: 0.65rem;
    right: 0.65rem;
  }
}

@media print {
  .no-print {
    display: none !important;
  }
}

/* Mobile Editor Responsive Enhancements */
.mobile-editor-sticky-bar {
  position: fixed;
  bottom: calc(64px + env(safe-area-inset-bottom, 0px));
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: rgba(17, 29, 47, 0.95);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 12px;
  z-index: 900;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.4);
}

.mobile-action-btn {
  height: 48px !important;
  text-transform: none !important;
}

@media (max-width: 959px) {
  .editor-container {
    padding: 1rem 0.75rem calc(120px + env(safe-area-inset-bottom, 0px));
  }
  .editor-form-card {
    padding: 1.25rem;
    border-radius: 16px;
  }
  .responsive-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  .item-row {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 12px;
  }
}
.sample-test-drive-banner {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.14) 0%, rgba(56, 189, 248, 0.08) 100%);
  border: 1px solid rgba(45, 212, 191, 0.35);
  box-shadow: 0 8px 30px rgba(20, 184, 166, 0.12);
  backdrop-filter: blur(12px);
  padding: 1.25rem 1.5rem;
  box-sizing: border-box;
  max-width: 100%;
  overflow: hidden;
}

.sample-banner-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
}

.sample-banner-body {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.65rem;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.sample-header-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.sample-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
}

.sample-banner-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.35;
  overflow-wrap: break-word;
  word-break: break-word;
}

.sample-banner-desc {
  font-size: 0.9rem;
  color: #cbd5e1;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: break-word;
  word-break: break-word;
}

.sample-email-break {
  word-break: break-all;
}

.sample-banner-actions {
  flex-shrink: 0;
}

.sample-cta-btn {
  padding: 0 1.25rem !important;
  height: auto !important;
  min-height: 44px;
  white-space: normal !important;
}

:deep(.sample-cta-btn .v-btn__content) {
  white-space: normal !important;
  text-align: center;
  line-height: 1.3;
}

.sample-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(45, 212, 191, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .sample-test-drive-banner {
    padding: 1rem;
  }
  .sample-banner-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  .sample-banner-body {
    gap: 0.75rem;
  }
  .sample-icon-wrap {
    width: 38px;
    height: 38px;
  }
  .sample-banner-title {
    font-size: 0.95rem;
  }
  .sample-banner-desc {
    font-size: 0.85rem;
  }
  .sample-banner-actions {
    width: 100%;
  }
  .sample-cta-btn {
    width: 100%;
    padding: 10px 16px !important;
  }
}

.editor-header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.voice-invoice-header-btn {
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.35);
}

.voice-prefill-banner {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(2, 132, 199, 0.1) 100%);
  border: 1px solid rgba(45, 212, 191, 0.35);
  padding: 1.15rem 1.35rem;
  backdrop-filter: blur(12px);
}

.voice-prefill-inner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.voice-prefill-body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex: 1;
  min-width: 0;
}

.voice-prefill-title-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.voice-prefill-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(45, 212, 191, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.voice-prefill-title {
  font-size: 1rem;
  font-weight: 700;
  color: #ffffff;
}

.matched-customer-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #2dd4bf;
  background: rgba(45, 212, 191, 0.14);
  border: 1px solid rgba(45, 212, 191, 0.3);
  border-radius: 999px;
  padding: 2px 9px;
}

.voice-prefill-summary {
  font-size: 0.88rem;
  color: #e2e8f0;
  margin: 0;
}

.voice-prefill-quote {
  font-size: 0.82rem;
  color: #94a3b8;
  font-style: italic;
  margin: 0;
}

.voice-prefill-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .editor-header-actions {
    width: 100%;
  }
  .editor-header-actions .v-btn {
    flex: 1 1 auto;
  }
  .voice-prefill-inner {
    flex-direction: column;
    align-items: stretch;
  }
  .voice-prefill-actions {
    justify-content: space-between;
  }
}
</style>
