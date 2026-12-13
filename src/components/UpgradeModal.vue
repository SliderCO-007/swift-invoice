<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="540" persistent>
    <v-card rounded="xl" class="pa-6 text-center limit-modal-card">
      <div class="d-flex justify-center mb-4">
        <v-avatar color="amber-lighten-5" size="64" class="crown-avatar">
          <v-icon icon="mdi-crown-outline" color="amber-darken-3" size="36"></v-icon>
        </v-avatar>
      </div>

      <h2 class="text-h5 font-weight-bold text-slate-900 mb-2">{{ title }}</h2>

      <p class="text-body-1 text-grey-darken-1 mb-5">
        {{ message }}
      </p>

      <v-card variant="tonal" color="primary" class="pa-4 mb-6 text-left rounded-lg feature-highlights-card">
        <div class="d-flex align-center mb-2">
          <v-icon color="primary" class="mr-2" size="small">mdi-check-circle</v-icon>
          <span class="text-body-2 font-weight-medium text-slate-800">Unlimited Monthly Invoices &amp; Active Projects</span>
        </div>
        <div class="d-flex align-center mb-2">
          <v-icon color="primary" class="mr-2" size="small">mdi-check-circle</v-icon>
          <span class="text-body-2 font-weight-medium text-slate-800">Lower Platform Fees: 0.25% on Pro &bull; 0.20% on Team</span>
        </div>
        <div class="d-flex align-center mb-2">
          <v-icon color="primary" class="mr-2" size="small">mdi-check-circle</v-icon>
          <span class="text-body-2 font-weight-medium text-slate-800">Automated Payment Reminders (3d before, due date, 7d overdue)</span>
        </div>
        <div class="d-flex align-center mb-2">
          <v-icon color="primary" class="mr-2" size="small">mdi-check-circle</v-icon>
          <span class="text-body-2 font-weight-medium text-slate-800">Receipt Photo Capture &amp; Job Expense Storage</span>
        </div>
        <div class="d-flex align-center">
          <v-icon color="primary" class="mr-2" size="small">mdi-check-circle</v-icon>
          <span class="text-body-2 font-weight-medium text-slate-800">Up to 2 Seats on Pro &bull; Unlimited Crew Seats on Team ($29/mo)</span>
        </div>
      </v-card>

      <div class="d-flex flex-column flex-sm-row gap-3 justify-center">
        <v-btn
          color="primary"
          size="large"
          rounded="pill"
          class="font-weight-bold px-6 text-none"
          elevation="2"
          to="/pricing"
          @click="$emit('update:modelValue', false)"
        >
          <v-icon start class="mr-1">mdi-rocket-launch</v-icon>
          {{ ctaText }}
        </v-btn>
        <v-btn
          variant="text"
          size="large"
          rounded="pill"
          color="grey-darken-1"
          class="text-none"
          @click="$emit('update:modelValue', false)"
        >
          Close
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Free Invoice Limit Reached'
  },
  message: {
    type: String,
    default: 'You’ve created 3 invoices this month, which is the maximum allowed on the Free plan. Your 3 free invoices automatically reset on the 1st of next month, or upgrade to Pro ($12/mo) for unlimited invoicing!'
  },
  ctaText: {
    type: String,
    default: 'Upgrade to Pro ($12/mo)'
  }
});

defineEmits(['update:modelValue']);
</script>

<style scoped>
.limit-modal-card {
  background: #ffffff;
}
.crown-avatar {
  border: 2px solid #fef3c7;
}
.feature-highlights-card {
  background-color: rgba(26, 58, 82, 0.04) !important;
  border: 1px solid rgba(26, 58, 82, 0.12) !important;
}
.gap-3 {
  gap: 12px;
}
</style>
