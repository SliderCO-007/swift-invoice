<template>
  <v-container v-if="!isDismissed" fluid class="pa-0">
    <v-card
      class="mb-6 upgrade-prompt-card position-relative"
      elevation="4"
      rounded="xl"
      color="primary"
    >
      <v-btn
        icon="mdi-close"
        variant="text"
        size="small"
        color="white"
        class="dismiss-btn opacity-80"
        @click="dismissPrompt"
        aria-label="Dismiss upgrade prompt"
      ></v-btn>

      <div class="d-flex flex-column flex-sm-row align-center text-center text-sm-left pa-5 pa-sm-6 pr-sm-12">
        <v-icon
          icon="mdi-rocket-launch-outline"
          size="x-large"
          color="white"
          class="mr-0 mr-sm-5 mb-4 mb-sm-0"
        ></v-icon>
        <div class="flex-grow-1 mb-5 mb-sm-0">
          <h3 class="text-h6 font-weight-bold text-white mb-1">
            Unlock Pro ($12/mo) &amp; Team ($29/mo)
          </h3>
          <p class="text-body-1 text-white opacity-80 mb-0">
            Get unlimited invoices &amp; projects, receipt photo capture, automated payment reminders, crew seats, and lower 0.25% / 0.20% fees.
          </p>
        </div>
        <v-btn
          to="/pricing"
          color="white"
          variant="elevated"
          class="font-weight-bold text-primary px-6"
          size="large"
          rounded="pill"
          >Upgrade Now</v-btn
        >
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const STORAGE_KEY = 'swift_invoice_upgrade_dismissed';
const isDismissed = ref(false);

onMounted(() => {
  if (localStorage.getItem(STORAGE_KEY) === 'true') {
    isDismissed.value = true;
  }
});

const dismissPrompt = () => {
  isDismissed.value = true;
  localStorage.setItem(STORAGE_KEY, 'true');
};
</script>

<style scoped>
.upgrade-prompt-card {
  background: linear-gradient(45deg, var(--primary-color) 0%, var(--secondary-color) 100%);
  transition: all 0.3s ease-in-out;
}
.upgrade-prompt-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg) !important;
}
.dismiss-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
}
.dismiss-btn:hover {
  opacity: 1 !important;
}
.text-primary {
    color: var(--primary-color) !important;
}
.opacity-80 {
    opacity: 0.8;
}
</style>
