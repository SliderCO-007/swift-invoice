<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useDisplay } from 'vuetify';
import useInvoices from '../composables/useInvoices';
import useUserSettings from '../composables/useUserSettings';
import useStripeConnect from '../composables/useStripeConnect';
import { userProfile } from '../composables/useAuth.js';
import InvoiceTable from './InvoiceTable.vue';
import CompanyInfoPrompt from './CompanyInfoPrompt.vue';
import UpgradePrompt from './UpgradePrompt.vue';
import UpgradeModal from './UpgradeModal.vue';
import DashboardChart from './DashboardChart.vue';
import StripeTrustBadge from './StripeTrustBadge.vue';
import VoiceInvoiceModal from './VoiceInvoiceModal.vue';

const router = useRouter();
const { mobile } = useDisplay();
const activeTab = ref('invoices');
const showLimitModal = ref(false);
const showVoiceModal = ref(false);

const { invoices, loading: invoicesLoading, error: invoicesError, deleteInvoice } = useInvoices();
const { settings, loading: settingsLoading, error: settingsError } = useUserSettings();
const { connectStatus, fetchConnectStatus, createConnectAccount, loading: stripeLoading, error: stripeError } = useStripeConnect();

const handleDirectStripeConnect = async () => {
  await createConnectAccount('/dashboard');
};

// --- ROBUST INITIAL LOAD TRACKING ---
const invoicesHaveLoaded = ref(false);
const settingsHaveLoaded = ref(false);
const stripeStatusHaveLoaded = ref(false);
const initialLoadTimeout = ref(false);
let timeoutId = null;

// Watch the loading status from the invoices composable
watch(invoicesLoading, (isLoading) => {
  if (!isLoading) {
    invoicesHaveLoaded.value = true;
  }
}, { immediate: true });

// Watch the loading status from the user settings composable
watch(settingsLoading, (isLoading) => {
  if (!isLoading) {
    settingsHaveLoaded.value = true;
  }
}, { immediate: true });

onMounted(async () => {
  // Start a timeout timer (7 seconds)
  timeoutId = setTimeout(() => {
    if (!stripeStatusHaveLoaded.value) {
      initialLoadTimeout.value = true;
      console.warn("Stripe Connect status loading timed out.");
    }
  }, 7000);

  try {
    await fetchConnectStatus();
  } catch (err) {
    console.error("Error loading Stripe status:", err);
  } finally {
    stripeStatusHaveLoaded.value = true;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }

  // If Stripe Connect loading resulted in an error, trigger the timeout reload screen
  if (stripeError.value) {
    initialLoadTimeout.value = true;
  }
});

onBeforeUnmount(() => {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
});

const reloadPage = () => {
  window.location.reload();
};

// The initial load is complete only when all data sources (invoices, settings, and Stripe status) have loaded.
const isInitialLoad = computed(() => !invoicesHaveLoaded.value || !settingsHaveLoaded.value || !stripeStatusHaveLoaded.value);
// --- END ROBUST LOADING STATE ---

const hasError = computed(() => invoicesError.value || settingsError.value);
const isFreePlan = computed(() => userProfile.value?.subscriptionStatus === 'free');
const invoiceLimitReached = computed(() => {
  if (!isFreePlan.value) return false;
  const currentMonth = new Date().toISOString().slice(0, 7);
  if (userProfile.value?.invoiceCountMonth !== currentMonth) return false;
  return (userProfile.value?.invoiceCount || 0) >= 3;
});
const hasInvoices = computed(() => invoices.value && invoices.value.length > 0);
const isDataLoading = computed(() => invoicesLoading.value || settingsLoading.value || stripeLoading.value);
const hasCompletedSample = computed(() => {
  return !!(
    userProfile.value?.sampleCompleted ||
    settings.value?.sampleCompleted ||
    (settings.value?.invoiceCounter || 0) > 0
  );
});

const dialogDelete = ref(false);
const itemToDeleteId = ref(null);

const createNewInvoice = () => {
  if (invoiceLimitReached.value) {
    showLimitModal.value = true;
    return;
  }
  router.push('/invoice/new');
};

const openVoiceInvoice = () => {
  if (invoiceLimitReached.value) {
    showLimitModal.value = true;
    return;
  }
  showVoiceModal.value = true;
};

const handleVoiceParsed = (parsedPayload) => {
  router.push({
    path: '/invoice/new',
    query: { voiceRun: String(Date.now()) },
    state: { invoicePrefill: parsedPayload }
  });
};

const editInvoice = (invoiceId) => {
  router.push(`/invoice/${invoiceId}`);
};

const openDeleteDialog = (invoiceId) => {
  itemToDeleteId.value = invoiceId;
  dialogDelete.value = true;
};

const closeDeleteDialog = () => {
  itemToDeleteId.value = null;
  dialogDelete.value = false;
};

const confirmDelete = async () => {
  if (itemToDeleteId.value) {
    try {
      await deleteInvoice(itemToDeleteId.value);
    } catch (err) {
      console.error("Failed to delete invoice:", err);
      alert(`Error deleting invoice: ${err.message}`);
    } finally {
      closeDeleteDialog();
    }
  }
};

const getStatusInfo = (status) => {
  const s = status ? status.toLowerCase() : 'pending';
  switch (s) {
    case 'paid': return { color: '#4CAF50', icon: 'mdi-check-circle-outline' };
    case 'payment_processing': return { color: '#3F51B5', icon: 'mdi-bank-transfer-in' };
    case 'overdue': return { color: '#F44336', icon: 'mdi-alert-circle-outline' };
    case 'pending': return { color: '#2196F3', icon: 'mdi-cash-clock' };
    default: return { color: '#9E9E9E', icon: 'mdi-help-circle-outline' };
  }
};

const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
};

const formatInvoiceNumber = (num) => `#${num}`;
const formatCurrency = (value) => new Intl.NumberFormat(undefined, { style: 'currency', currency: settings.value?.currency || 'USD' }).format(value || 0);

// Mobile KPI stats computation
const totalPaidRevenue = computed(() =>
  (invoices.value || [])
    .filter(i => i.status && i.status.toLowerCase() === 'paid')
    .reduce((sum, i) => sum + (i.total || 0), 0)
);

const totalPendingRevenue = computed(() => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (invoices.value || [])
    .filter(i => {
      const status = i.status ? i.status.toLowerCase() : '';
      const dueDate = i.dueDate && typeof i.dueDate.toDate === 'function' ? i.dueDate.toDate() : new Date(i.dueDate);
      return status === 'pending' && dueDate >= today;
    })
    .reduce((sum, i) => sum + (i.total || 0), 0);
});

const totalOverdueRevenue = computed(() => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (invoices.value || [])
    .filter(i => {
      const status = i.status ? i.status.toLowerCase() : '';
      const dueDate = i.dueDate && typeof i.dueDate.toDate === 'function' ? i.dueDate.toDate() : new Date(i.dueDate);
      return status === 'overdue' || (status === 'pending' && dueDate < today);
    })
    .reduce((sum, i) => sum + (i.total || 0), 0);
});
</script>

<template>
  <div>
    <!-- Skeleton Loading State -->
    <div v-if="isInitialLoad && !initialLoadTimeout" class="dashboard-container skeleton-loading">
      <header class="dashboard-header mb-6">
        <div>
          <v-skeleton-loader type="heading" max-width="250px" class="bg-transparent mb-2"></v-skeleton-loader>
          <v-skeleton-loader type="subtitle" max-width="180px" class="bg-transparent"></v-skeleton-loader>
        </div>
      </header>

      <!-- Skeleton for Invoices list table -->
      <v-skeleton-loader type="table-heading, table-thead, table-tbody" class="rounded-xl"></v-skeleton-loader>
    </div>

    <!-- Timeout / Load Failure Error State -->
    <div v-else-if="initialLoadTimeout" class="page-loading-container px-4 text-center">
      <v-icon size="80" color="#ff5252" class="mb-4">mdi-alert-circle-outline</v-icon>
      <h3 class="text-h4 font-weight-bold mb-2">Unable to Load Workspace</h3>
      <p class="text-body-1 text-grey-lighten-1 mb-6" style="max-width: 480px; line-height: 1.6;">
        We encountered a delay while retrieving your payment account verification status. Please reload the page to try again.
      </p>
      <v-btn 
        color="primary" 
        @click="reloadPage" 
        size="large" 
        rounded="lg" 
        class="px-6 font-weight-bold"
        elevation="2"
      >
        <v-icon start class="mr-2">mdi-reload</v-icon>
        Reload Page
      </v-btn>
    </div>

    <div v-else class="dashboard-container">
      <header class="dashboard-header">
        <div>
          <h1 class="welcome-message">Your Invoices</h1>
          <p class="date-display">A summary of your recent invoices.</p>
        </div>
        <div class="dashboard-header-actions">
          <v-btn
            @click="openVoiceInvoice"
            color="#0d9488"
            variant="flat"
            rounded="lg"
            prepend-icon="mdi-microphone"
            class="text-white text-none font-weight-bold voice-dashboard-btn"
          >
            Voice Invoice
          </v-btn>
        </div>
      </header>

      <UpgradeModal v-model="showLimitModal" />
      <VoiceInvoiceModal v-model="showVoiceModal" @parsed="handleVoiceParsed" />

      <v-alert
        v-if="invoiceLimitReached"
        type="warning"
        variant="outlined"
        class="mb-4"
        prominent
        :icon="false"
      >
        <template v-slot:text>
          You have reached the 3-invoice limit for the free plan. Please upgrade to Pro for unlimited invoicing.
        </template>
        <template v-slot:append>
          <v-btn to="/pricing" color="warning" variant="flat">Upgrade</v-btn>
        </template>
      </v-alert>

      <UpgradePrompt v-if="isFreePlan && hasInvoices && !invoiceLimitReached && !settingsLoading" />
      <CompanyInfoPrompt v-if="!settings.company?.name && !settingsLoading" />
      
      <!-- Stripe Connect Prompt for Authenticated Users (Custom Glassmorphic Card) -->
      <div
        v-if="hasInvoices && settings.company?.name && !connectStatus.chargesEnabled && !connectStatus.invalidAccount && !settingsLoading"
        class="stripe-warning-banner mb-4"
      >
        <div class="banner-content">
          <div class="banner-text-wrapper">
            <div class="banner-text">
              <div class="banner-header-row">
                <v-icon color="#635bff" class="banner-icon mr-2">mdi-qrcode-scan</v-icon>
                <span class="banner-title">{{ connectStatus.connected ? 'Finish Stripe Setup to Enable QR Codes' : 'Payment Account Not Connected — QR Codes Hidden' }}</span>
              </div>
              <p class="banner-desc mb-3">
                <template v-if="connectStatus.connected">
                  Your Stripe account is still pending verification, so <strong>Scan-to-Pay QR codes are currently hidden</strong> on your invoices and PDFs. Finish verification to start accepting instant payments:
                </template>
                <template v-else>
                  On-invoice <strong>Scan-to-Pay QR codes are hidden</strong> until you connect a Stripe payment account. Connect in about 2 minutes to unlock 1-tap QR checkout and automatic "Paid" invoice updates:
                </template>
              </p>
              <StripeTrustBadge :company-name="settings?.company?.name" />
            </div>
          </div>
          <v-btn 
            @click="handleDirectStripeConnect"
            :loading="stripeLoading"
            color="#635bff" 
            variant="flat" 
            prepend-icon="mdi-credit-card-outline"
            class="connect-btn-banner text-none font-weight-bold"
          >
            {{ connectStatus.connected ? 'Finish Stripe Verification' : 'Connect Stripe to Enable QR Codes' }}
          </v-btn>
        </div>
      </div>

      <!-- Stripe Connect Error Banner (Deleted/Invalid Stripe Account) -->
      <div
        v-if="connectStatus.invalidAccount"
        class="stripe-error-banner mb-4"
      >
        <div class="banner-content">
          <div class="banner-text-wrapper">
            <v-icon color="#ff5252" class="banner-icon mr-3">mdi-alert-circle-outline</v-icon>
            <div class="banner-text">
              <span class="banner-title text-red">Stripe Payment Account Issue — QR Codes Paused</span>
              <p class="banner-desc">There is an issue with your connected Stripe payment account (deleted or disabled in Stripe), so <strong>Scan-to-Pay QR codes are currently hidden</strong> on your invoices. Please contact support at <a href="mailto:support@scangoinvoice.com" class="support-link">support@scangoinvoice.com</a> or reconnect your account.</p>
            </div>
          </div>
          <v-btn 
            @click="handleDirectStripeConnect"
            :loading="stripeLoading"
            color="#ff5252" 
            variant="flat" 
            class="connect-btn-banner text-none font-weight-bold"
          >
            Reconnect Stripe
          </v-btn>
        </div>
      </div>

      <!-- Dashboard Tab System -->
      <v-tabs v-model="activeTab" bg-color="transparent" color="primary" class="mb-4" align-tabs="center">
        <v-tab value="invoices" class="text-capitalize font-weight-bold">
          <v-icon start class="mr-1">mdi-file-document-outline</v-icon>
          Invoices
        </v-tab>
        <v-tab value="analytics" class="text-capitalize font-weight-bold">
          <v-icon start class="mr-1">mdi-chart-line</v-icon>
          Analytics
        </v-tab>
      </v-tabs>

      <v-window v-model="activeTab">
        <!-- Invoices Workspace -->
        <v-window-item value="invoices">
          <main class="dashboard-content">
            <div v-if="hasError" class="error-container">
              <v-alert type="error" dense outlined>
                There was an error loading your dashboard. Please refresh the page.
              </v-alert>
            </div>

            <div v-else>
              <div v-if="invoicesLoading && !invoices.length" class="loading-container">
                <v-progress-circular indeterminate size="48" color="primary"></v-progress-circular>
                <p>Loading invoices...</p>
              </div>
              <div v-else-if="!invoices.length && !isDataLoading" class="no-invoices-container">
                <img src="/no_invoices.svg" alt="No Invoices Illustration" class="no-invoices-illustration" />
                <h3 class="text-h5 font-weight-bold mb-2">
                  {{ hasCompletedSample ? 'Ready for Your First Client Invoice' : 'Welcome to ScanGo Invoice' }}
                </h3>
                <p class="text-body-1 text-grey-lighten-1 mt-1 mb-6" style="max-width: 480px; margin: 0 auto; line-height: 1.5;">
                  {{ hasCompletedSample
                    ? 'Your sample test drive is complete and your 3 free monthly invoices are ready. Click below to create a real invoice for your client!'
                    : 'We pre-filled your registration details into a sample invoice. Click below to see your professional invoice in seconds!'
                  }}
                </p>
                <v-btn 
                  :to="hasCompletedSample ? '/invoice/new' : '/invoice/new?sample=true'" 
                  color="primary" 
                  size="large" 
                  rounded="lg"
                  elevation="3"
                  class="text-none font-weight-bold first-invoice-btn mt-2"
                >
                  <v-icon start class="mr-1">{{ hasCompletedSample ? 'mdi-plus-circle-outline' : 'mdi-flash' }}</v-icon>
                  <span>{{ hasCompletedSample ? 'Create Client Invoice' : 'Create Your First Invoice (Prefilled)' }}</span>
                </v-btn>
              </div>

              <div v-else>
                <!-- Mobile Glanceable KPI Carousel -->
                <div v-if="invoices && invoices.length" class="mobile-stats-carousel d-md-none mb-4">
                  <div class="mobile-scroll-row no-scrollbar">
                    <!-- Total Revenue Card -->
                    <div class="mobile-kpi-card glass-emerald mobile-scroll-item">
                      <div class="kpi-icon-wrap emerald-icon">
                        <v-icon icon="mdi-cash-check" size="20" color="#34d399"></v-icon>
                      </div>
                      <div class="kpi-content">
                        <span class="kpi-label">Paid Revenue</span>
                        <span class="kpi-value">{{ formatCurrency(totalPaidRevenue) }}</span>
                      </div>
                    </div>

                    <!-- Pending Card -->
                    <div class="mobile-kpi-card glass-blue mobile-scroll-item">
                      <div class="kpi-icon-wrap blue-icon">
                        <v-icon icon="mdi-cash-clock" size="20" color="#38bdf8"></v-icon>
                      </div>
                      <div class="kpi-content">
                        <span class="kpi-label">Pending</span>
                        <span class="kpi-value">{{ formatCurrency(totalPendingRevenue) }}</span>
                      </div>
                    </div>

                    <!-- Overdue Card -->
                    <div class="mobile-kpi-card glass-amber mobile-scroll-item">
                      <div class="kpi-icon-wrap amber-icon">
                        <v-icon icon="mdi-alert-circle-outline" size="20" color="#fbbf24"></v-icon>
                      </div>
                      <div class="kpi-content">
                        <span class="kpi-label">Overdue</span>
                        <span class="kpi-value">{{ formatCurrency(totalOverdueRevenue) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <InvoiceTable :invoices="invoices" @delete-invoice="openDeleteDialog" @edit-invoice="editInvoice"/>
              </div>
            </div>
          </main>
        </v-window-item>

        <!-- Analytics Overview -->
        <v-window-item value="analytics">
          <div class="analytics-content pa-2">
            <DashboardChart :invoices="invoices" class="mt-2" />
          </div>
        </v-window-item>
      </v-window>

      <!-- Desktop Floating Action Button (Hidden on Mobile where BottomNav FAB exists) -->
      <v-fab 
        icon="mdi-plus" 
        location="bottom right" 
        size="64" 
        color="primary" 
        app 
        appear 
        @click="createNewInvoice" 
        title="Create New Invoice" 
        class="fab-button d-none d-md-flex" 
        :disabled="isDataLoading || invoiceLimitReached"
      ></v-fab>

      <v-dialog v-model="dialogDelete" max-width="500px">
        <v-card>
          <v-card-title class="text-h5">Are you sure?</v-card-title>
          <v-card-text>Do you really want to delete this invoice? This action cannot be undone.</v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue-darken-1" variant="text" @click="closeDeleteDialog">Cancel</v-btn>
            <v-btn color="red-darken-1" variant="text" @click="confirmDelete">Delete</v-btn>
            <v-spacer></v-spacer>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <footer class="dashboard-footer">
        <p>&copy; 2026 ScanGo Invoice. All rights reserved. | <a href="mailto:support@scangoinvoice.com">support@scangoinvoice.com</a> | <router-link to="/guide">User Guide</router-link></p>
      </footer>
    </div>
  </div>
</template>


<style scoped>
.page-loading-container { display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; gap: 1.5rem; background-color: #111d2f; color: #f1f5f9; }
.dashboard-container { padding: 1rem; background-color: #111d2f; min-height: 100vh; color: #f1f5f9; }

/* Skeleton Loading Premium Dark Glassmorphic Theme Overrides */
.skeleton-loading :deep(.v-skeleton-loader) {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(16px);
}
.skeleton-loading :deep(.v-skeleton-loader__bone) {
  background: rgba(255, 255, 255, 0.05) !important;
}
.skeleton-loading :deep(.bg-transparent) {
  background: transparent !important;
  border: none !important;
  backdrop-filter: none !important;
  box-shadow: none !important;
}
.dashboard-header {
  padding: 1rem 1rem 0 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.dashboard-header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.voice-dashboard-btn {
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.35);
}
.welcome-message { font-size: 2.2rem; font-weight: 700; color: #fff; }
.date-display { font-size: 1rem; color: #94A3B8; }
.no-invoices-container { text-align: center; padding: 4rem 2rem; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); backdrop-filter: blur(16px); border-radius: 24px; margin-top: 2rem; color: #f1f5f9; }
.no-invoices-illustration { max-width: 220px; margin-bottom: 2rem; }
.invoices-header-desktop { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding: 0 1rem; }
.fab-button { transition: transform 0.3s ease; }
.fab-button:hover { transform: scale(1.1); box-shadow: 0 10px 30px rgba(25, 118, 210, 0.5); }
.dashboard-footer { text-align: center; padding: 3rem 1rem 1rem; font-size: 0.9rem; color: #64748B; }
.dashboard-footer a { color: #f1f5f9; text-decoration: none; }
.dashboard-footer a:hover { text-decoration: underline; }
.loading-container, .error-container { text-align: center; padding: 3rem; }

:deep(.v-card:not(.stat-card)) {
  background: rgba(255, 255, 255, 0.03) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(16px);
  color: #f1f5f9 !important;
}
:deep(.text-grey-darken-1), :deep(.text-grey-darken-3), :deep(.text-grey-darken-4) {
  color: #f1f5f9 !important;
}
:deep(.text-medium-emphasis) {
  color: #94a3b8 !important;
}

.stripe-warning-banner {
  background: rgba(99, 91, 255, 0.04);
  border: 1px solid rgba(99, 91, 255, 0.2);
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(12px);
  text-align: left;
}

.stripe-error-banner {
  background: rgba(244, 67, 54, 0.05);
  border: 1px solid rgba(244, 67, 54, 0.2);
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(12px);
  text-align: left;
}

.support-link {
  color: #ff8a80 !important;
  text-decoration: underline !important;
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
  flex: 1;
  min-width: 0;
  width: 100%;
}

.banner-header-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.35rem;
}

.banner-icon {
  font-size: 26px;
  flex-shrink: 0;
}

.banner-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  width: 100%;
}

.banner-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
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

.first-invoice-btn {
  height: auto !important;
  min-height: 48px;
  padding: 12px 24px !important;
  white-space: normal !important;
  text-align: center;
  max-width: 100%;
  line-height: 1.35;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

:deep(.first-invoice-btn .v-btn__content) {
  white-space: normal !important;
  text-align: center;
  line-height: 1.35;
  word-break: normal;
  overflow-wrap: break-word;
}

@media (max-width: 600px) {
    .dashboard-container { padding: 0.5rem; }
    .dashboard-header {
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 1.5rem 0.5rem 0 0.5rem;
    }
    .dashboard-header-actions {
      width: 100%;
      justify-content: center;
    }
    .voice-dashboard-btn {
      width: 100%;
      max-width: 340px;
      min-height: 44px;
    }
    .welcome-message { font-size: 1.8rem; }
    .invoices-header-desktop { display: none; }
    .dashboard-footer { padding: 2rem 0.5rem 1rem; }
    .no-invoices-container { padding: 2.5rem 1rem; }
    .first-invoice-btn {
      width: 100%;
      max-width: 340px;
      padding: 12px 16px !important;
      font-size: 0.95rem;
    }

    /* Warning banner mobile adjustments */
    .stripe-warning-banner, .stripe-error-banner {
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
    .banner-title {
      font-size: 1rem;
    }
    .banner-desc {
      font-size: 0.875rem;
    }
    .connect-btn-banner {
      width: 100%;
    }
}

/* Mobile KPI Carousel Styles */
.mobile-stats-carousel {
  margin-top: 0.5rem;
}

.mobile-kpi-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 160px;
  padding: 12px 16px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
}

.glass-emerald {
  background: rgba(16, 185, 129, 0.08);
  border-color: rgba(16, 185, 129, 0.2);
}

.glass-blue {
  background: rgba(56, 189, 248, 0.08);
  border-color: rgba(56, 189, 248, 0.2);
}

.glass-amber {
  background: rgba(245, 158, 11, 0.08);
  border-color: rgba(245, 158, 11, 0.2);
}

.kpi-icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.emerald-icon {
  background: rgba(16, 185, 129, 0.15);
}

.blue-icon {
  background: rgba(56, 189, 248, 0.15);
}

.amber-icon {
  background: rgba(245, 158, 11, 0.15);
}

.kpi-content {
  display: flex;
  flex-direction: column;
}

.kpi-label {
  font-size: 0.72rem;
  font-weight: 500;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.kpi-value {
  font-size: 1.15rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}
</style>
