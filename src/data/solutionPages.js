/**
 * Evergreen Keyword-Slugged Solution Pages Data & Schema.org JSON-LD Builders
 * Single source of truth shared between Vue solution page components and
 * scripts/generate-lp-meta.js (for pre-rendered HTML meta + JSON-LD).
 */

const ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': 'https://scangoinvoice.com/#organization',
  name: 'ScanGo Invoice',
  url: 'https://scangoinvoice.com/',
  logo: {
    '@type': 'ImageObject',
    url: 'https://scangoinvoice.com/Logo.webp',
  },
  email: 'support@scangoinvoice.com',
  sameAs: [
    'https://www.facebook.com/scangoinvoice',
    'https://www.instagram.com/scangoinvoice',
  ],
};

const PLAN_OFFERS_SCHEMA = [
  {
    '@type': 'Offer',
    name: 'Free Plan',
    price: '0',
    priceCurrency: 'USD',
    description:
      'Free forever ($0/month, no credit card required). Includes 3 invoices/month, 1 active project with time tracking and 1-click invoice conversion, AI Voice-to-Invoice, Stripe Connect payments (Cards, Apple Pay, Google Pay, ACH capped at $5, QR codes), Text-2-Pay SMS & email delivery, 1 seat, and 0% ScanGo platform fees.',
    url: 'https://scangoinvoice.com/pricing',
    availability: 'https://schema.org/InStock',
  },
  {
    '@type': 'Offer',
    name: 'Pro Plan',
    price: '12',
    priceCurrency: 'USD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '12',
      priceCurrency: 'USD',
      unitText: 'MONTH',
      referenceQuantity: {
        '@type': 'QuantitativeValue',
        value: '1',
        unitCode: 'MON',
      },
    },
    description:
      '$12/month or $120/year (2 months free). Includes unlimited invoices, unlimited active projects, mobile receipt photo capture & expense storage, automated payment reminders, up to 2 seats, weekly revenue/tax CSV exports, priority email support, and 0% ScanGo platform fees.',
    url: 'https://scangoinvoice.com/pricing',
    availability: 'https://schema.org/InStock',
  },
  {
    '@type': 'Offer',
    name: 'Team Plan',
    price: '29',
    priceCurrency: 'USD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '29',
      priceCurrency: 'USD',
      unitText: 'MONTH',
      referenceQuantity: {
        '@type': 'QuantitativeValue',
        value: '1',
        unitCode: 'MON',
      },
    },
    description:
      '$29/month or $290/year. Everything in Pro plus unlimited crew member seats with zero per-seat fees, owner-only revenue privacy (crew sees assigned projects only), team hours payroll-ready CSV exports, VIP priority support, and 0% ScanGo platform fees.',
    url: 'https://scangoinvoice.com/pricing',
    availability: 'https://schema.org/InStock',
  },
];

export const solutionPages = {
  'contractor-invoicing': {
    slug: 'contractor-invoicing',
    routePath: '/contractor-invoicing',
    canonicalUrl: 'https://scangoinvoice.com/contractor-invoicing/',
    breadcrumbName: 'Contractor Invoicing',
    metaTitle: 'Contractor Invoicing Software & On-Site Payments | ScanGo Invoice',
    metaDescription:
      'Mobile contractor invoicing built for plumbers, electricians, HVAC, and trade crews. Create invoices by voice, accept card, Apple Pay, QR & $5-capped ACH with 0% platform fees.',
    applicationSubCategory: 'Contractor Invoicing & Mobile Payment Software',
    hero: {
      eyebrow: 'Built for Plumbers, Electricians, HVAC, Painters & Trade Crews',
      eyebrowIcon: 'mdi-hard-hat',
      headline: 'Contractor Invoicing Built for the Job Site',
      headlineHighlight: 'Get Paid Before You Leave the Driveway.',
      subtitle:
        'Skip Sunday-night paperwork and $400 card readers. Speak your invoice from the truck with AI Voice-to-Invoice, let clients scan your QR code or tap a Text-2-Pay SMS link, and keep 0% ScanGo platform fees on every job.',
      primaryCta: { label: 'Start Free — No Card Needed', to: '/register' },
      secondaryCta: { label: 'Try Live Payment Demo', to: '/pay/demo' },
      trustPills: [
        { icon: 'mdi-percent-outline', text: '0% ScanGo platform fees on every plan' },
        { icon: 'mdi-check-decagram', text: 'Free: 3 invoices/mo & 1 active project' },
        { icon: 'mdi-cellphone-check', text: 'No card reader hardware required' },
      ],
    },
    audienceSection: {
      title: 'Designed for Hands-On Trades & Field Service Pros',
      subtitle:
        'Whether you run solo service calls or manage a multi-truck crew, ScanGo turns completed jobs into direct bank payouts in under 60 seconds.',
      tags: [
        'Plumbing & Drain Pros',
        'Electricians',
        'HVAC Technicians',
        'Painters & Drywallers',
        'Roofers & Remodelers',
        'Landscapers & Lawn Care',
        'Handymen & General Contractors',
        'Auto & Mobile Mechanics',
      ],
    },
    pillarsSection: {
      title: 'Why Trade Contractors Switch to ScanGo Invoice',
      subtitle:
        'Legacy accounting software assumes you sit at a desk. ScanGo is engineered for dirty hands, bright sun, and fast driveway checkouts.',
      items: [
        {
          icon: 'mdi-microphone-outline',
          accent: 'teal',
          badge: 'Included on All Plans',
          title: 'AI Voice-to-Invoice From the Truck',
          description:
            'Tap the microphone and speak naturally — "Invoice Sam Jackson for 4 hours of trim painting at $85/hr and $88 in supplies, due today." ScanGo fuzzy-matches your saved clients and catalog rates and pre-fills the invoice in seconds.',
        },
        {
          icon: 'mdi-qrcode-scan',
          accent: 'sky',
          badge: 'On-Site & Remote',
          title: 'Scan-to-Pay QR & Text-2-Pay SMS',
          description:
            'Show the full-screen QR code on your phone so homeowners can pay with Apple Pay, Google Pay, Card, or ACH on the spot — or text a 1-click payment link right to their phone with automatic payment confirmation receipts.',
        },
        {
          icon: 'mdi-cash-check',
          accent: 'emerald',
          badge: '0% Platform Fee',
          title: 'Keep More Margin on Big Jobs ($5 ACH Cap)',
          description:
            'ScanGo charges 0% platform fees across Free, Pro, and Team. You only pay Stripe’s standard processing rates (2.9% + 30¢ cards; 0.8% capped at $5 flat for ACH) — saving $45 on a single $5,000 remodel ACH vs. Square or Wave.',
        },
        {
          icon: 'mdi-shield-account-outline',
          accent: 'amber',
          badge: 'Team Plan — $29/mo',
          title: 'Unlimited Crew Seats With Owner-Only Privacy',
          description:
            'Invite your field techs to log job hours and snap supply-house receipt photos on assigned projects without paying per-seat software taxes. Your invoices, billing rates, revenue totals, and Stripe payouts stay strictly Owner-only.',
        },
      ],
    },
    comparisonSection: {
      title: 'Real Job-Site Fee Comparison: ScanGo vs. Square & Wave',
      subtitle:
        'Square and Wave mark up payment rates on their free plans. With 0% ScanGo platform fees and Stripe’s $5 ACH cap, you keep more of every paid invoice.',
      headers: ['Contractor Job Scenario', 'Square Free', 'Wave Starter', 'ScanGo Invoice (0% Fee)'],
      rows: [
        {
          label: '$500 Service Call (Card)',
          cells: ['$16.80', '$15.10', '$14.80 (Lowest fee)'],
        },
        {
          label: '$2,000 Repair Job (Card)',
          cells: ['$66.30', '$58.60', '$58.30 (Save $8 vs Square)'],
        },
        {
          label: '$2,000 Install Deposit (ACH)',
          cells: ['$20.00', '$20.00', '$5.00 (4× cheaper — save $15)'],
        },
        {
          label: '$5,000 Remodel Draw (ACH)',
          cells: ['$50.00', '$50.00', '$5.00 (10× cheaper — save $45)'],
        },
      ],
      footnote:
        'Based on standard US online rates: Stripe direct via ScanGo (2.9% + 30¢ cards; 0.8% ACH capped at $5), Square Free (3.3% + 30¢ online cards; 1% uncapped ACH), Wave Starter (2.9% + 60¢ cards; 1% ACH). Cash and check invoices are always $0.',
    },
    workflowSection: {
      title: 'How On-Site Contractor Invoicing Works',
      steps: [
        {
          number: '1',
          title: 'Finish the Job & Speak or Tap',
          description:
            'Use AI Voice-to-Invoice or select your saved client and labor/material catalog items on your phone in under 60 seconds.',
        },
        {
          number: '2',
          title: 'Present QR or Send Text-2-Pay SMS',
          description:
            'Display the full-screen Scan-to-Pay QR code right in the driveway, or send an instant SMS or email payment link with an attached PDF.',
        },
        {
          number: '3',
          title: 'Client Pays in 1 Tap (No App Needed)',
          description:
            'Your customer checks out securely via Stripe using Apple Pay, Google Pay, Credit/Debit Card, or low-fee ACH bank transfer.',
        },
        {
          number: '4',
          title: 'Direct Bank Payout & Auto-Receipt',
          description:
            'Your invoice automatically flips to Paid, your client gets a receipt, and funds deposit directly from Stripe to your bank account.',
        },
      ],
    },
    featureList: [
      'AI Voice-to-Invoice creation on mobile and desktop',
      '0% ScanGo platform fees on Free, Pro, and Team plans',
      'Stripe Connect online payments (Credit/Debit Cards, Apple Pay, Google Pay, and 0.8% ACH capped at $5)',
      'In-person Scan-to-Pay QR terminal mode with live payment confirmation',
      '1-click Text-2-Pay SMS and email invoice delivery with automatic receipts',
      '6 customizable branded PDF invoice templates',
      'Project time tracking, mobile receipt photo capture (Pro/Team), and 1-click invoice conversion',
      'Automated payment reminders (Pro/Team) and owner-only crew revenue privacy (Team)',
    ],
    faqs: [
      {
        question: 'Do contractors need a separate card reader or POS terminal to accept payments with ScanGo Invoice?',
        answer:
          'No. ScanGo Invoice replaces hardware card readers with dynamic Scan-to-Pay QR codes and 1-click Text-2-Pay SMS payment links powered by Stripe Connect. Homeowners scan your phone screen or tap the link to pay with Apple Pay, Google Pay, Credit/Debit Card, or ACH bank transfer — no app download or card terminal required.',
      },
      {
        question: 'How much does ScanGo Invoice charge contractors on online card and ACH payments?',
        answer:
          'ScanGo Invoice charges 0% platform fees on every plan (Free, Pro, and Team). When clients pay online through Stripe Connect, you only pay Stripe’s standard processing rates — typically 2.9% + 30¢ for credit/debit cards, or 0.8% capped at $5 flat for US ACH bank transfers. Invoices marked paid by cash or check always have $0 fees.',
      },
      {
        question: 'Why is ScanGo’s $5 ACH cap important for contractors billing large jobs?',
        answer:
          'On $2,000 to $10,000+ remodel, roofing, HVAC, or electrical invoices, uncapped 1% ACH fees charged by competitors like Square and Wave cost $20 to $100+ per invoice. Because ScanGo charges 0% platform fees on top of Stripe Connect, Stripe’s native $5 maximum ACH cap stays intact — saving you $45 on a single $5,000 ACH payment.',
      },
      {
        question: 'What is included in the ScanGo Invoice Free plan for solo contractors?',
        answer:
          'The Free plan ($0/month, no credit card required) includes up to 3 invoices per month (resetting on the 1st), 1 active project with time tracking and 1-click invoice conversion, AI Voice-to-Invoice creation, Stripe Connect online payments with 0% ScanGo platform fees, Text-2-Pay SMS and email delivery, 6 branded PDF templates, unlimited saved clients and catalog items, and 1 owner seat.',
      },
      {
        question: 'Can my field crew log job hours and supply receipts without seeing my company revenue or invoices?',
        answer:
          'Yes. On the Team plan ($29/month or $290/year for unlimited crew seats with zero per-seat fees), invited crew members only see the specific projects you assign to them so they can log hours and snap material receipt photos from the field. Invoices, client billing rates, revenue reports, and Stripe payout settings remain strictly Owner-only.',
      },
      {
        question: 'Does ScanGo Invoice work on iPhone and Android without downloading a heavy app?',
        answer:
          'Yes. ScanGo Invoice is a fast, mobile-first web app (PWA) that runs in Safari or Chrome and installs directly to your iPhone or Android Home Screen in seconds for full-screen job-site access.',
      },
    ],
    crossLink: {
      eyebrow: 'Need multi-day job tracking?',
      title: 'Explore Project Time, Expense & 1-Click Invoicing',
      description:
        'See how ScanGo tracks billable hours, captures supply-house receipt photos, and rolls entire jobs into itemized client invoices in one click.',
      ctaLabel: 'View Project Invoicing Solution',
      to: '/project-invoicing',
    },
    relatedGuides: [
      {
        title: 'ScanGo vs. Square & Wave: The Real Cost of "Free" Invoicing Fees',
        to: '/blog/scango-vs-square-vs-wave-invoicing-fees',
      },
      {
        title: '8 Ways Trade Contractors Can Get Paid Same-Day on the Job Site',
        to: '/blog/contractor-same-day-payment-guide',
      },
      {
        title: 'How to Accept Credit Cards, Apple Pay & ACH Without a $400 Card Reader',
        to: '/blog/accept-mobile-payments-without-terminal',
      },
    ],
  },

  'project-invoicing': {
    slug: 'project-invoicing',
    routePath: '/project-invoicing',
    canonicalUrl: 'https://scangoinvoice.com/project-invoicing/',
    breadcrumbName: 'Project Invoicing',
    metaTitle: 'Project Invoicing, Time Tracking & Expense Billing | ScanGo Invoice',
    metaDescription:
      'Track billable project hours, capture job expenses and supply receipts, and convert active projects into itemized client invoices in one click. Start free with 1 active project.',
    applicationSubCategory: 'Project Time Tracking & Invoicing Software',
    hero: {
      eyebrow: 'Time Tracking · Supply Receipt Capture · 1-Click Client Billing',
      eyebrowIcon: 'mdi-folder-clock-outline',
      headline: 'Project Invoicing & Time Tracking Made Effortless',
      headlineHighlight: 'Turn Tracked Work into Paid Invoices in One Click.',
      subtitle:
        'Stop guessing what you worked last Tuesday or losing crumpled supply-house receipts on the truck dash. Log billable hours and expenses under each client project, then roll everything into a polished, payable invoice in one click.',
      primaryCta: { label: 'Start Free — 1 Active Project Included', to: '/register' },
      secondaryCta: { label: 'Compare Free, Pro & Team Plans', to: '/pricing' },
      trustPills: [
        { icon: 'mdi-folder-check-outline', text: 'Free: 1 active project & 3 invoices/mo' },
        { icon: 'mdi-camera-outline', text: 'Pro ($12/mo): Unlimited projects & receipt photos' },
        { icon: 'mdi-percent-outline', text: '0% ScanGo platform fees on every plan' },
      ],
    },
    audienceSection: {
      title: 'Built for Hourly, Milestone & Material-Plus-Labor Billing',
      subtitle:
        'Any business that tracks hours or reimbursable expenses across multi-day jobs can eliminate manual spreadsheet billing.',
      tags: [
        'Remodelers & Trade Crews',
        'Freelance Designers & Developers',
        'Independent Consultants',
        'Creative & Marketing Studios',
        'IT & Managed Service Pros',
        'Property Maintenance Teams',
        'Event & Production Coordinators',
        'Bookkeepers & Operations Teams',
      ],
    },
    pillarsSection: {
      title: 'Everything You Need From First Hour Logged to Final Payout',
      subtitle:
        'Keep project labor, material receipts, crew time logs, and online invoice payments in one lightweight workspace.',
      items: [
        {
          icon: 'mdi-clock-plus-outline',
          accent: 'teal',
          badge: 'Included on Free (1 Project)',
          title: 'Per-Project Hourly Rates & Billable Time Logs',
          description:
            'Create a project with a default hourly rate tied to your client, log billable or non-billable hours from your phone or laptop, and watch real-time labor totals calculate automatically.',
        },
        {
          icon: 'mdi-receipt-text-check-outline',
          accent: 'sky',
          badge: 'Pro & Team Plans',
          title: 'Mobile Receipt Photo Capture & Expense Storage',
          description:
            'Snap photos of lumber, plumbing parts, software, or travel receipts right at checkout. Expenses are categorized, stored securely in cloud storage, and linked directly to the client project so nothing gets forgotten.',
        },
        {
          icon: 'mdi-lightning-bolt-outline',
          accent: 'emerald',
          badge: 'Zero Re-Typing',
          title: '1-Click Project-to-Invoice Conversion',
          description:
            'When the milestone or job wraps up, click Convert to Invoice. ScanGo rolls your billable hours and expenses into clean, editable invoice line items — ready to send via email, Text-2-Pay SMS, or Scan-to-Pay QR.',
        },
        {
          icon: 'mdi-account-group-outline',
          accent: 'amber',
          badge: 'Team Plan — Unlimited Seats',
          title: 'Crew Field Logging & Payroll-Ready CSV Exports',
          description:
            'Assign crew members or helpers to active projects so they log their own hours and supply receipts in real time. Owners keep complete revenue privacy and export team hours and tax reports to CSV or PDF.',
        },
      ],
    },
    comparisonSection: {
      title: 'Project Invoicing Limits by Plan (Clear & Transparent)',
      subtitle:
        'Test ScanGo on a live client project for $0, then upgrade only when you need unlimited simultaneous projects, receipt photo storage, or crew seats.',
      headers: ['Project Capability', 'Free ($0/mo)', 'Pro ($12/mo)', 'Team ($29/mo)'],
      rows: [
        {
          label: 'Active Projects',
          cells: ['1 active project', 'Unlimited', 'Unlimited'],
        },
        {
          label: 'Monthly Invoices',
          cells: ['3 / month (resets 1st)', 'Unlimited', 'Unlimited'],
        },
        {
          label: 'Time Logging & 1-Click Invoice',
          cells: ['Included', 'Included', 'Included'],
        },
        {
          label: 'Receipt Photo Capture & Storage',
          cells: ['Upgrade to Pro', 'Included', 'Included'],
        },
        {
          label: 'Automated Payment Reminders',
          cells: ['Manual only', 'Auto (3d, due, 7d)', 'Auto (3d, due, 7d)'],
        },
        {
          label: 'Seats & Crew Revenue Privacy',
          cells: ['1 seat (owner)', 'Up to 2 seats', 'Unlimited crew seats'],
        },
        {
          label: 'ScanGo Platform Fee on Stripe',
          cells: ['0%', '0%', '0%'],
        },
      ],
      footnote:
        'Annual billing saves 2 months free: Pro is $120/year ($10/mo) and Team is $290/year ($24.17/mo). Standard Stripe processing applies separately on online payments.',
    },
    workflowSection: {
      title: 'From Active Project to Paid Invoice in 4 Steps',
      steps: [
        {
          number: '1',
          title: 'Create a Client Project',
          description:
            'Assign your customer, set a default hourly labor rate, and optionally assign team members (Pro/Team) in seconds.',
        },
        {
          number: '2',
          title: 'Log Hours & Job Expenses on the Go',
          description:
            'Record time entries as work happens and attach supply receipt photos (Pro/Team) straight from your smartphone camera.',
        },
        {
          number: '3',
          title: 'Convert to Invoice in One Click',
          description:
            'Roll logged billable labor and project expenses into a pre-filled, branded invoice — review, adjust taxes or discounts, and finalize.',
        },
        {
          number: '4',
          title: 'Send & Collect Online With 0% Platform Fees',
          description:
            'Deliver via email, Text-2-Pay SMS, or Scan-to-Pay QR so clients pay via Card, Apple Pay, Google Pay, or $5-capped ACH via Stripe.',
        },
      ],
    },
    featureList: [
      '1 active project included free (unlimited active projects on Pro & Team)',
      'Per-project default hourly labor rates with billable and non-billable time tracking',
      '1-click project-to-invoice conversion that rolls hours and expenses into pre-filled line items',
      'Mobile receipt photo capture and categorized cloud expense storage (Pro & Team)',
      'Automated payment reminders 3 days before due date, on due date, and 7 days overdue (Pro & Team)',
      'Unlimited crew member seats with owner-only revenue privacy (Team plan)',
      'Monthly sales, tax collected, and team hours CSV/PDF report exports',
      '0% ScanGo platform fees on Stripe Connect card, Apple Pay, Google Pay, and $5-capped ACH payments',
    ],
    faqs: [
      {
        question: 'How many projects are included on the ScanGo Invoice Free plan?',
        answer:
          'The Free plan ($0/month) includes 1 active project at a time with billable time tracking and 1-click conversion to an invoice, plus up to 3 finalized invoices per month. When you complete or archive your active project you can start a new one, or upgrade to Pro ($12/month or $120/year) for unlimited active projects and unlimited invoices.',
      },
      {
        question: 'How does 1-click project-to-invoice conversion work?',
        answer:
          'Inside any project, click "Convert to Invoice" and ScanGo automatically pulls your client details, logged billable time entries (multiplied by your project hourly rate), and billable job expenses directly into the Invoice Editor. You can review every line item, apply tax or discounts, and send immediately without re-typing.',
      },
      {
        question: 'Is receipt photo capture included on the Free plan or Pro plan?',
        answer:
          'Receipt photo capture and cloud expense receipt storage are included on the Pro ($12/month or $120/year) and Team ($29/month or $290/year) plans. The Free plan includes 1 active project with time tracking, 1-click invoice conversion, AI Voice-to-Invoice, and 3 invoices per month so you can test the core workflow at $0.',
      },
      {
        question: 'Can I track both billable and non-billable project hours?',
        answer:
          'Yes. Every time and expense entry inside a ScanGo project includes a billable toggle so you can keep full internal records of non-billable work or overhead while only rolling billable items onto the client-facing invoice.',
      },
      {
        question: 'Can my team or subcontractors log time on projects without seeing billing totals?',
        answer:
          'Yes. On the Team plan ($29/month for unlimited seats) or Pro plan (up to 2 seats), invited members log hours and attach material receipts only on projects assigned to them. All invoicing, customer balances, company revenue reports, and Stripe payout settings remain strictly Owner-only.',
      },
      {
        question: 'Can I export project hours and revenue data for payroll or my accountant?',
        answer:
          'Yes. ScanGo Pro and Team include dedicated Sales Reports and Team Hours breakdowns with CSV and print-ready PDF exports so you can hand off clean monthly sales, tax collected, and crew hours data to your bookkeeper or payroll provider.',
      },
    ],
    crossLink: {
      eyebrow: 'Need on-site driveway payments?',
      title: 'Explore Contractor Invoicing & Instant Job-Site Payments',
      description:
        'See how plumbers, electricians, HVAC techs, and field pros use AI Voice-to-Invoice, Scan-to-Pay QR codes, and $5-capped ACH to get paid same-day.',
      ctaLabel: 'View Contractor Invoicing Solution',
      to: '/contractor-invoicing',
    },
    relatedGuides: [
      {
        title: 'ScanGo Invoice vs. QuickBooks & Xero: Fast Billing Without Accounting Bloat',
        to: '/blog/scango-vs-quickbooks-xero-comparison',
      },
      {
        title: 'Net 30 vs. Due on Receipt: Which Invoice Terms Actually Get You Paid?',
        to: '/blog/net-30-vs-due-on-receipt',
      },
      {
        title: 'ScanGo vs. Square & Wave: The Real Cost of "Free" Invoicing Fees',
        to: '/blog/scango-vs-square-vs-wave-invoicing-fees',
      },
    ],
  },
};

export const solutionPagesList = Object.values(solutionPages);

/**
 * Build explicit, machine-readable Schema.org JSON-LD (@graph) combining
 * SoftwareApplication (with Free/Pro/Team Offers), FAQPage, and BreadcrumbList.
 */
export function buildSolutionJsonLd(page) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${page.canonicalUrl}#software`,
        name: 'ScanGo Invoice',
        alternateName: page.breadcrumbName,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: page.applicationSubCategory,
        operatingSystem: 'Web, iOS, Android',
        url: page.canonicalUrl,
        image: 'https://scangoinvoice.com/og_image.png?v=2',
        description: page.metaDescription,
        featureList: page.featureList,
        publisher: ORGANIZATION_SCHEMA,
        offers: PLAN_OFFERS_SCHEMA,
      },
      {
        '@type': 'FAQPage',
        '@id': `${page.canonicalUrl}#faq`,
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${page.canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://scangoinvoice.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.breadcrumbName,
            item: page.canonicalUrl,
          },
        ],
      },
    ],
  };
}
