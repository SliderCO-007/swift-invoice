import { createRouter, createWebHistory } from 'vue-router';
import { currentUser, userProfile, isAuthReady } from '../composables/useAuth.js'; // Import the promise `authIsReady`
import LandingPage from '../components/LandingPage.vue';
import CustomersView from '../components/CustomersView.vue';

const routes = [
  {
    path: '/',
    name: 'LandingPage',
    component: LandingPage,
  },
  {
    path: '/contractor-invoicing',
    name: 'ContractorInvoicing',
    component: () => import('../components/ContractorInvoicingPage.vue'),
  },
  {
    path: '/project-invoicing',
    name: 'ProjectInvoicing',
    component: () => import('../components/ProjectInvoicingPage.vue'),
  },
  {
    path: '/lp/get-paid-faster',
    name: 'ContractorLandingPage',
    component: () => import('../components/ContractorLandingPage.vue'),
  },
  {
    path: '/lp/weekend-freedom',
    name: 'WeekendLandingPage',
    component: () => import('../components/WeekendLandingPage.vue'),
  },
  {
    path: '/lp/time-is-money',
    name: 'TimeIsMoneyLandingPage',
    component: () => import('../components/TimeIsMoneyLandingPage.vue'),
  },
  {
    path: '/lp/no-paywall',
    name: 'NoPaywallLandingPage',
    component: () => import('../components/NoPaywallLandingPage.vue'),
  },
  {
    path: '/lp/receipt-rescue',
    name: 'ReceiptRescueLandingPage',
    component: () => import('../components/ReceiptRescueLandingPage.vue'),
  },
  {
    path: '/features',
    name: 'Features',
    component: () => import('../components/FeaturesPage.vue'),
  },
  {
    path: '/reviews',
    name: 'Reviews',
    component: () => import('../components/ReviewsPage.vue'),
  },
  {
    path: '/privacy',
    name: 'Privacy',
    component: () => import('../components/PrivacyPolicy.vue'),
  },
  {
    path: '/about',
    name: 'AboutUs',
    component: () => import('../components/AboutUsPage.vue'),
  },
  {
    path: '/terms',
    name: 'Terms',
    component: () => import('../components/TermsOfService.vue'),
  },
  {
    path: '/pricing',
    name: 'Pricing',
    component: () => import('../components/PricingPage.vue'),
  },
  {
    path: '/blog',
    name: 'BlogIndex',
    component: () => import('../components/BlogIndex.vue'),
  },
  {
    path: '/blog/:slug',
    name: 'BlogPost',
    component: () => import('../components/BlogPost.vue'),
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../components/RegisterPage.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../components/LoginPage.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('../components/ResetPasswordPage.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/auth/action',
    name: 'AuthAction',
    component: () => import('../components/ActionHandlerPage.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/payment-success',
    name: 'PaymentSuccess',
    component: () => import('../components/PaymentSuccess.vue'),
  },
  {
    path: '/payment-cancel',
    name: 'PaymentCancel',
    component: () => import('../components/PaymentCancel.vue'),
  },
  {
    path: '/create-invoice-success',
    name: 'CreateInvoiceSuccess',
    component: () => import('../components/CreateInvoiceSuccess.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../components/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/customers',
    name: 'Customers',
    component: CustomersView,
    meta: { requiresAuth: true }
  },
  {
    path: '/items',
    name: 'Items',
    component: () => import('../components/ItemsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../components/UserSettings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/team',
    name: 'TeamSettings',
    component: () => import('../components/TeamSettings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/onboarding',
    name: 'Onboarding',
    component: () => import('../components/OnboardingWizard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/invoice/new',
    name: 'InvoiceNew',
    component: () => import('../components/InvoiceEditor.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/invoice/:id',
    name: 'InvoiceView',
    component: () => import('../components/InvoiceView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pay/demo',
    name: 'DemoPayment',
    component: () => import('../components/DemoPayment.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/pay/:invoiceId',
    name: 'PublicPayment',
    component: () => import('../components/PublicPayment.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/payment/:invoiceId',
    redirect: to => `/pay/${to.params.invoiceId}`
  },
  {
    path: '/invoices',
    name: 'InvoiceList',
    component: () => import('../components/InvoiceList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('../components/ReportsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/guide',
    name: 'UserGuide',
    component: () => import('../components/UserGuidePage.vue'),
    meta: { requiresAuth: false }
  },
  { path: '/stripe-setup-guide', name: 'StripeSampleGuide', component: () => import('../components/StripeSampleGuide.vue'), meta: { requiresAuth: false } },
  { path: '/projects',          name: 'Projects',      component: () => import('../components/ProjectsView.vue'),  meta: { requiresAuth: true } },
  { path: '/projects/new',      name: 'ProjectNew',    component: () => import('../components/ProjectEditor.vue'), meta: { requiresAuth: true } },
  { path: '/projects/:id',      name: 'ProjectDetail', component: () => import('../components/ProjectDetail.vue'), meta: { requiresAuth: true } },
  { path: '/projects/:id/edit', name: 'ProjectEdit',   component: () => import('../components/ProjectEditor.vue'), meta: { requiresAuth: true } },
  {
    path: '/unsubscribe',
    name: 'Unsubscribe',
    component: () => import('../components/UnsubscribePage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../components/NotFound.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return new Promise((resolve) => {
        setTimeout(() => {
          try {
            const el = document.querySelector(to.hash);
            if (el) {
              resolve({ el: to.hash, behavior: 'smooth' });
              return;
            }
          } catch {
            // Ignore invalid CSS selector in hash
          }
          resolve({ top: 0 });
        }, 300); // A short delay to allow the page to render
      });
    }
    return { top: 0 };
  },
});

// --- NAVIGATION GUARD ---
// This guard is now much cleaner. It waits for the initial auth check to complete
// before making any decisions about routing.
router.beforeEach(async (to, from, next) => {
  // Support legacy or email hash-based payment URLs (e.g., #/payment/:id or #/pay/:id)
  if (to.path === '/' && typeof window !== 'undefined' && window.location.hash) {
    const hash = window.location.hash;
    const match = hash.match(/^#\/(?:payment|pay)\/([^/?#]+)/);
    if (match) {
      const invoiceId = match[1];
      return next({ path: `/pay/${invoiceId}`, replace: true });
    }
  }

  // Wait for the authIsReady promise to resolve.
  await isAuthReady;

  const user = currentUser.value; // Now this value is guaranteed to be correct.
  const profile = userProfile.value;
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest);

  if (requiresAuth && !user) {
    // If a route requires authentication and the user is not logged in, redirect to login.
    next({ name: 'Login' });
  } else if (requiresGuest && user) {
    // If a route is for guests only (like login/register) and the user is logged in, redirect to the dashboard.
    next({ name: 'Dashboard' });
  } else {
    // Check role-based route access for members
    if (user && profile && profile.role === 'member') {
      const ownerOnlyRoutes = [
        'Settings', 'Onboarding', 'Reports', 'TeamSettings', 
        'ProjectNew', 'ProjectEdit', 'Customers', 'Items', 'Dashboard'
      ];
      
      if (ownerOnlyRoutes.includes(to.name)) {
        console.warn(`User with role 'member' blocked from route: ${to.name}`);
        next({ name: 'Projects' });
        return;
      }
      
      // Also block from creating guest invoices if logged in as member
      if (to.name === 'InvoiceNew') {
        next({ name: 'Projects' });
        return;
      }
    }
    
    // Otherwise, allow navigation.
    next();
  }
});

router.afterEach((to, from) => {
  // Clear the chunk reload target on successful navigation
  try {
    sessionStorage.removeItem('chunk-reload-target');
  } catch (e) {
    console.error('sessionStorage is not available:', e);
  }

  // Track page views with Meta Pixel on route changes
  if (typeof fbq !== 'undefined') {
    fbq('track', 'PageView');
  }
});

router.onError((error, to) => {
  const isChunkError = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(error.message);
  
  if (isChunkError) {
    try {
      const reloadTarget = sessionStorage.getItem('chunk-reload-target');
      if (reloadTarget !== to.fullPath) {
        sessionStorage.setItem('chunk-reload-target', to.fullPath);
        window.location.reload();
      } else {
        console.error('Failed to load chunk after reload:', error);
        alert("We had trouble loading the latest updates. Please check your internet connection and try refreshing the page.");
      }
    } catch (e) {
      // Fallback if sessionStorage is disabled or blocked (e.g., incognito security policy)
      console.error('sessionStorage is not available for reload guard:', e);
      window.location.reload();
    }
  }
});

export default router;

