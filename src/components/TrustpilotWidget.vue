<template>
  <!-- TrustBox widget container -->
  <div
    ref="trustbox"
    class="trustpilot-widget"
    data-locale="en-US"
    data-template-id="56278e9abfbbba0bdcd568bc"
    data-businessunit-id="69a9732af09a47296725e587"
    data-token="5dfcd411-0873-4375-b52e-ec09bb9201dc"
    data-style-height="52px"
    data-style-width="100%"
    data-theme="dark"
  >
    <a
      href="https://www.trustpilot.com/review/scangoinvoice.com"
      target="_blank"
      rel="noopener noreferrer"
      class="trustpilot-fallback-link"
    >
      Review us on Trustpilot
    </a>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

const trustbox = ref(null);
let retryTimer = null;
let existingScript = null;

const initWidget = () => {
  if (trustbox.value && window.Trustpilot?.loadFromElement) {
    window.Trustpilot.loadFromElement(trustbox.value, true);
    return true;
  }
  return false;
};

const handleScriptLoad = () => {
  initWidget();
};

onMounted(async () => {
  await nextTick();

  // 1. If Trustpilot bootstrap is already ready (e.g. from index.html or previous route), render immediately.
  if (initWidget()) {
    return;
  }

  // 2. Reuse existing Trustpilot script (including the defer tag in index.html) or inject it once.
  existingScript =
    document.getElementById('trustpilot-script') ||
    document.querySelector('script[src*="widget.trustpilot.com"]');

  if (!existingScript) {
    existingScript = document.createElement('script');
    existingScript.id = 'trustpilot-script';
    existingScript.type = 'text/javascript';
    existingScript.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
    existingScript.async = true;
    document.head.appendChild(existingScript);
  }

  existingScript.addEventListener('load', handleScriptLoad, { once: true });

  // 3. Fallback poll in case the script finished loading right before the listener attached.
  let attempts = 0;
  retryTimer = window.setInterval(() => {
    attempts += 1;
    if (initWidget() || attempts >= 20) {
      window.clearInterval(retryTimer);
      retryTimer = null;
    }
  }, 250);
});

onBeforeUnmount(() => {
  if (existingScript) {
    existingScript.removeEventListener('load', handleScriptLoad);
  }
  if (retryTimer) {
    window.clearInterval(retryTimer);
    retryTimer = null;
  }
});
</script>

<style scoped>
.trustpilot-widget {
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trustpilot-fallback-link {
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.trustpilot-fallback-link:hover {
  color: #ffffff;
  text-decoration: underline;
}
</style>
