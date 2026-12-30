/**
 * ScanGo Invoice Blog & Small Business Resource Hub
 * Static data repository for SEO, guides, and business resources.
 */

export const blogPosts = [
  {
    id: 6,
    slug: 'scango-vs-square-vs-wave-invoicing-fees',
    title: 'ScanGo Invoice vs. Square & Wave: The Real Cost of "Free" Invoicing Fees',
    subtitle: 'Square and Wave advertise $0 free tiers, then bake their margin into your card and ACH rates. Here is the exact dollar-for-dollar math across 4 real job sizes with ScanGo’s 0% platform fee.',
    category: 'Software Comparison',
    targetAudience: 'Contractors, Trades, Freelancers & Local Service Pros',
    author: {
      name: 'ScanGo Product Strategy',
      role: 'Pricing & Payment Operations',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-12-27',
    readTime: '5 min read',
    tags: ['Square Alternative', 'Wave Alternative', '0% Platform Fee', 'ACH Payments', 'Stripe Connect', 'Contractor Invoicing'],
    metaDescription: 'Side-by-side invoicing fee comparison of ScanGo Invoice (0% platform fee) vs. Square Free and Wave Starter across $500 card, $2,000 card, $2,000 ACH, and $5,000 ACH jobs.',
    featured: true,
    content: `
      <p class="lead">When you compare free invoicing apps, Square and Wave look hard to beat on paper: <strong>$0/month</strong> and "no platform fee." But when you look closely at what actually leaves your payout on every paid invoice, a different picture emerges.</p>

      <p>Square and Wave don't skip charging a platform margin on their free tiers—<strong>they bundle it directly into their payment processing rates</strong>. Because ScanGo Invoice charges a <strong>0% platform fee on every plan (Free, Pro, and Team)</strong>, you pay Stripe's direct standard rates only—making ScanGo cheaper than both Square Free and Wave Starter on every online card and ACH payment.</p>

      <h2>1. The "No Platform Fee" Illusion: Free Tier Rates Side by Side</h2>
      <p>Standard direct Stripe online processing is <strong>2.9% + $0.30</strong> for cards and <strong>0.8% capped at $5.00</strong> for US ACH bank transfers. Here is how Square Free, Wave Starter, and ScanGo Invoice compare when a customer pays your invoice online:</p>

      <div class="fee-rate-grid">
        <div class="fee-rate-card">
          <div class="fee-rate-header">
            <span class="fee-brand">Square Free</span>
            <span class="fee-pill fee-pill-warn">Marked-Up Rate</span>
          </div>
          <div class="fee-rate-lines">
            <div class="fee-rate-line">
              <span>Online Cards</span>
              <strong class="text-coral">3.3% + 30&cent;</strong>
            </div>
            <div class="fee-rate-line">
              <span>ACH Bank Transfer</span>
              <strong class="text-coral">1.0% (uncapped)</strong>
            </div>
          </div>
          <p class="fee-rate-note">+0.40% built into online card invoices; no cap on ACH on the Free plan.</p>
        </div>

        <div class="fee-rate-card">
          <div class="fee-rate-header">
            <span class="fee-brand">Wave Starter</span>
            <span class="fee-pill fee-pill-amber">Higher Per-Txn</span>
          </div>
          <div class="fee-rate-lines">
            <div class="fee-rate-line">
              <span>Online Cards</span>
              <strong class="text-amber">2.9% + 60&cent;</strong>
            </div>
            <div class="fee-rate-line">
              <span>ACH Bank Transfer</span>
              <strong class="text-coral">1.0% ($1 min)</strong>
            </div>
          </div>
          <p class="fee-rate-note">+$0.30 added per Visa/MC/Discover swipe; Amex runs 3.4% + 60&cent;.</p>
        </div>

        <div class="fee-rate-card fee-rate-card-winner">
          <div class="fee-rate-header">
            <span class="fee-brand">ScanGo Invoice</span>
            <span class="fee-pill fee-pill-win">0% Platform Fee</span>
          </div>
          <div class="fee-rate-lines">
            <div class="fee-rate-line">
              <span>Online Cards</span>
              <strong class="text-emerald">2.9% + 30&cent;</strong>
            </div>
            <div class="fee-rate-line">
              <span>ACH Bank Transfer</span>
              <strong class="text-emerald">0.8% (max $5)</strong>
            </div>
          </div>
          <p class="fee-rate-note">Pure Stripe pass-through across Free, Pro &amp; Team. Cash &amp; check always $0.</p>
        </div>
      </div>

      <h2>2. Four Real-World Invoice Scenarios (Dollar-for-Dollar Math)</h2>
      <p>Percentages are easy to gloss over until you plug in real job tickets. Below is the exact processing fee deducted across four everyday contractor and service-business invoice scenarios:</p>

      <div class="fee-scenario-grid">
        <!-- Scenario 1 -->
        <div class="fee-scenario-card">
          <div class="scenario-top">
            <span class="scenario-kicker">Scenario 1 &bull; Credit / Debit Card</span>
            <span class="scenario-save-pill">Lowest Fee</span>
          </div>
          <h3>$500 Card Invoice</h3>
          <p class="scenario-desc">Everyday service call, diagnostic visit, or quick repair.</p>
          <div class="scenario-bars">
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Square Free <small>(3.3% + 30&cent;)</small></span><strong>$16.80</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Wave Starter <small>(2.9% + 60&cent;)</small></span><strong>$15.10</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-amber" style="width: 90%;"></div></div>
            </div>
            <div class="scenario-row scenario-row-win">
              <div class="scenario-row-meta"><span>ScanGo (0% fee) <small>(2.9% + 30&cent;)</small></span><strong>$14.80</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-emerald" style="width: 88%;"></div></div>
            </div>
          </div>
          <p class="scenario-footnote">Cheaper than both Square ($2.00 saved) and Wave (Amex on Wave is $17.60).</p>
        </div>

        <!-- Scenario 2 -->
        <div class="fee-scenario-card">
          <div class="scenario-top">
            <span class="scenario-kicker">Scenario 2 &bull; Credit / Debit Card</span>
            <span class="scenario-save-pill">Save $8 vs Square</span>
          </div>
          <h3>$2,000 Card Invoice</h3>
          <p class="scenario-desc">Full-day equipment install, panel upgrade, or multi-room job.</p>
          <div class="scenario-bars">
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Square Free <small>(3.3% + 30&cent;)</small></span><strong>$66.30</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Wave Starter <small>(2.9% + 60&cent;)</small></span><strong>$58.60</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-amber" style="width: 88%;"></div></div>
            </div>
            <div class="scenario-row scenario-row-win">
              <div class="scenario-row-meta"><span>ScanGo (0% fee) <small>(2.9% + 30&cent;)</small></span><strong>$58.30</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-emerald" style="width: 87%;"></div></div>
            </div>
          </div>
          <p class="scenario-footnote">Saves $8.00 per invoice vs. Square Free (Wave Amex runs $68.60).</p>
        </div>

        <!-- Scenario 3 -->
        <div class="fee-scenario-card fee-scenario-highlight">
          <div class="scenario-top">
            <span class="scenario-kicker">Scenario 3 &bull; ACH Bank Transfer</span>
            <span class="scenario-save-pill scenario-save-strong">4&times; Cheaper (&minus;$15)</span>
          </div>
          <h3>$2,000 ACH Invoice</h3>
          <p class="scenario-desc">Where Stripe's $5 ACH cap separates ScanGo from uncapped 1% apps.</p>
          <div class="scenario-bars">
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Square Free <small>(1.0%, uncapped)</small></span><strong>$20.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Wave Starter <small>(1.0%)</small></span><strong>$20.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row scenario-row-win">
              <div class="scenario-row-meta"><span>ScanGo (0% fee) <small>(Stripe $5 cap)</small></span><strong>$5.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-emerald" style="width: 25%;"></div></div>
            </div>
          </div>
          <p class="scenario-footnote">One $2,000 ACH invoice saves $15—more than the entire $12/mo cost of ScanGo Pro.</p>
        </div>

        <!-- Scenario 4 -->
        <div class="fee-scenario-card fee-scenario-highlight">
          <div class="scenario-top">
            <span class="scenario-kicker">Scenario 4 &bull; Big Project ACH</span>
            <span class="scenario-save-pill scenario-save-strong">10&times; Cheaper (&minus;$45)</span>
          </div>
          <h3>$5,000 ACH Invoice</h3>
          <p class="scenario-desc">Remodel draws, roofing deposits, hardscaping, or commercial work.</p>
          <div class="scenario-bars">
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Square Free <small>(1.0%, uncapped)</small></span><strong>$50.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row">
              <div class="scenario-row-meta"><span>Wave Starter <small>(1.0%)</small></span><strong>$50.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-coral" style="width: 100%;"></div></div>
            </div>
            <div class="scenario-row scenario-row-win">
              <div class="scenario-row-meta"><span>ScanGo (0% fee) <small>(Stripe $5 cap)</small></span><strong>$5.00</strong></div>
              <div class="scenario-track"><div class="scenario-fill fill-emerald" style="width: 10%;"></div></div>
            </div>
          </div>
          <p class="scenario-footnote">Saves $45 on a single invoice because Stripe's $5 ACH cap stays intact.</p>
        </div>
      </div>

      <h2>3. Quick-Reference Fee Summary Table</h2>
      <p>Bookmark or share this side-by-side table before your next large quote:</p>

      <div class="comparison-table-wrapper responsive-fee-table-wrap">
        <table class="comparison-table responsive-fee-table">
          <thead>
            <tr>
              <th>Payment Scenario</th>
              <th>Square Free</th>
              <th>Wave Starter</th>
              <th class="col-scango">ScanGo (0% Fee)</th>
              <th>Your Advantage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Scenario"><span class="cell-val"><strong>$500 Card Invoice</strong></span></td>
              <td data-label="Square Free"><span class="cell-val">$16.80 <small>(3.3% + 30&cent;)</small></span></td>
              <td data-label="Wave Starter"><span class="cell-val">$15.10 <small>(2.9% + 60&cent;)</small></span></td>
              <td data-label="ScanGo (0% Fee)" class="col-scango"><span class="cell-val"><strong>$14.80</strong></span></td>
              <td data-label="Your Advantage"><span class="cell-val"><span class="adv-badge">Cheaper than both</span></span></td>
            </tr>
            <tr>
              <td data-label="Scenario"><span class="cell-val"><strong>$2,000 Card Invoice</strong></span></td>
              <td data-label="Square Free"><span class="cell-val">$66.30</span></td>
              <td data-label="Wave Starter"><span class="cell-val">$58.60 <small>(Amex $68.60)</small></span></td>
              <td data-label="ScanGo (0% Fee)" class="col-scango"><span class="cell-val"><strong>$58.30</strong></span></td>
              <td data-label="Your Advantage"><span class="cell-val"><span class="adv-badge">Saves $8 vs. Square</span></span></td>
            </tr>
            <tr>
              <td data-label="Scenario"><span class="cell-val"><strong>$2,000 ACH Invoice</strong></span></td>
              <td data-label="Square Free"><span class="cell-val">$20.00 <small>(1%, no cap)</small></span></td>
              <td data-label="Wave Starter"><span class="cell-val">$20.00 <small>(1%)</small></span></td>
              <td data-label="ScanGo (0% Fee)" class="col-scango"><span class="cell-val"><strong>$5.00</strong> <small>($5 cap)</small></span></td>
              <td data-label="Your Advantage"><span class="cell-val"><span class="adv-badge adv-badge-strong">4&times; cheaper (&minus;$15)</span></span></td>
            </tr>
            <tr>
              <td data-label="Scenario"><span class="cell-val"><strong>$5,000 ACH Invoice</strong></span></td>
              <td data-label="Square Free"><span class="cell-val">$50.00</span></td>
              <td data-label="Wave Starter"><span class="cell-val">$50.00</span></td>
              <td data-label="ScanGo (0% Fee)" class="col-scango"><span class="cell-val"><strong>$5.00</strong> <small>($5 cap)</small></span></td>
              <td data-label="Your Advantage"><span class="cell-val"><span class="adv-badge adv-badge-strong">Saves $45 on one job</span></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">Pro Tip</span>
          <strong>Why the $5 ACH Cap Changes the Math for Trades &amp; Contractors</strong>
        </div>
        <p>If you invoice $2,000 to $10,000+ for HVAC installs, plumbing rough-ins, landscaping, roofing, or remodeling, letting clients pay via ACH bank transfer right from your ScanGo payment link caps processing at <strong>$5 flat</strong>. On uncapped 1% platforms, a $5,000 draw costs $50 and a $10,000 draw costs $100—every single time.</p>
      </div>

      <h2>4. Simple Plans That Scale Without Per-Seat Taxes</h2>
      <p>Every ScanGo Invoice tier carries <strong>0% ScanGo platform fees</strong> and direct Stripe payouts straight to your bank account (and invoices marked paid by cash or check always have $0 fees):</p>

      <div class="fee-plan-grid">
        <div class="fee-plan-card">
          <div class="fee-plan-name">Free</div>
          <div class="fee-plan-price">$0<span>/mo</span></div>
          <p class="fee-plan-meta">0% ScanGo platform fee</p>
          <ul>
            <li>3 invoices / month (resets on the 1st)</li>
            <li>1 active project with time tracking</li>
            <li>AI Voice-to-Invoice, Text-2-Pay SMS &amp; QR</li>
            <li>No credit card required</li>
          </ul>
        </div>

        <div class="fee-plan-card fee-plan-card-featured">
          <div class="fee-plan-name">Pro</div>
          <div class="fee-plan-price">$12<span>/mo</span></div>
          <p class="fee-plan-meta">or $120/yr (2 months free) &bull; 0% fee</p>
          <ul>
            <li>Unlimited invoices &amp; active projects</li>
            <li>Receipt photo capture &amp; expense storage</li>
            <li>Automated payment reminders</li>
            <li>Up to 2 seats (owner + helper/bookkeeper)</li>
          </ul>
        </div>

        <div class="fee-plan-card">
          <div class="fee-plan-name">Team</div>
          <div class="fee-plan-price">$29<span>/mo</span></div>
          <p class="fee-plan-meta">or $290/yr &bull; 0% fee</p>
          <ul>
            <li>Unlimited crew member seats ($0/seat tax)</li>
            <li>Crew logs job hours &amp; supply receipts</li>
            <li>Owner-only revenue &amp; rate privacy</li>
            <li>Payroll-ready team hours CSV exports</li>
          </ul>
        </div>
      </div>

      <h2>5. Honest Breakdown: Which Platform Fits Your Business Best?</h2>
      <p>Different businesses need different tools. Here is a straightforward way to decide:</p>
      <ul>
        <li><strong>Choose Square</strong> if you run a brick-and-mortar retail counter, cafe, or storefront that depends on physical countertop registers and retail inventory POS hardware.</li>
        <li><strong>Choose Wave</strong> if your #1 priority is free double-entry bookkeeping (balance sheets and bank reconciliation) and you rarely send high-ticket ACH invoices.</li>
        <li><strong>Choose ScanGo Invoice</strong> if you bill from the field or on the go and want <strong>0% platform fees</strong>, Stripe's <strong>$5 ACH cap</strong>, <strong>AI Voice-to-Invoice</strong>, <strong>Text-2-Pay SMS</strong>, <strong>Scan-to-Pay QR codes</strong>, on-site receipt capture, and flat-rate crew seats without accounting bloat.</li>
      </ul>

      <div class="article-summary-card">
        <h3>Bottom Line</h3>
        <p>Don't judge an invoicing app solely by its monthly sticker price—check the card markup and ACH cap. With <strong>0% ScanGo platform fees</strong> across Free, Pro, and Team, you keep more of every job from day one, whether a client pays $500 by Apple Pay or $5,000 by ACH bank transfer.</p>
      </div>
    `
  },
  {
    id: 5,
    slug: 'scango-vs-quickbooks-xero-comparison',
    title: 'ScanGo Invoice vs. QuickBooks & Xero: Do You Really Need a $400/Year Accounting Ledger?',
    subtitle: 'Why thousands of freelancers, solo operators, and small businesses are ditching bloated corporate accounting software for streamlined, mobile-first invoicing.',
    category: 'Software Comparison',
    targetAudience: 'Small Business Owners, Freelancers & Solo Operators',
    author: {
      name: 'ScanGo Product Strategy',
      role: 'Business Operations & Billing',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-09-26',
    readTime: '6 min read',
    tags: ['QuickBooks Alternative', 'Xero Alternative', 'Invoicing', 'Small Business', 'Cash Flow', 'Stripe Payments'],
    metaDescription: 'Detailed comparison of ScanGo Invoice vs. QuickBooks Online and Xero. Discover how small businesses, freelancers, and contractors save $300-$900/year and get paid faster without accounting bloat.',
    featured: false,
    content: `
      <p class="lead">Every year, hundreds of thousands of independent operators, freelancers, and small business owners sign up for QuickBooks Online or Xero believing that's simply "what you have to use to bill a client." Six months later, they find themselves paying <strong>$400 to $1,000+ per year</strong> for bloated enterprise accounting ledgers, wrestling with debit-and-credit jargon, and spending their Sunday nights sorting paperwork at the kitchen table.</p>

      <p>Here is the truth that corporate accounting software vendors don't want you to know: <strong>over 85% of small businesses and solo operators don't need a full double-entry general ledger to run their day-to-day operations.</strong> What they actually need is a fast, frictionless way to track their hours, capture job expenses, send professional invoices, and collect payments on the spot.</p>

      <h2>1. The Accounting Illusion: Invoicing vs. Double-Entry Bookkeeping</h2>
      <p>QuickBooks and Xero were conceived and engineered for certified public accountants (CPAs), corporate controllers, and bookkeepers. Their core architecture revolves around the chart of accounts, bank statement reconciliation, journal adjustments, and tax schedules.</p>
      <p>When all you want to do is charge a client for 4 hours of consulting, a weekend wedding photoshoot, or a residential plumbing repair, navigating multi-level accounting menus is painful overkill. In QuickBooks or Xero, sending a bill requires multiple screens, slow-loading web forms, and dozens of mandatory accounting tags. In ScanGo Invoice, you can open the app on your phone and produce an agency-grade, tax-calculated invoice in <strong>under 60 seconds</strong>.</p>

      <h2>2. The True Cost: How QuickBooks and Xero Pricing Sneaks Up on You</h2>
      <p>Software subscription creep is one of the silent profit killers for small businesses. Consider what you actually pay over 12 months:</p>
      <ul>
        <li><strong>QuickBooks Online:</strong> The entry "Simple Start" tier starts around <strong>$35/month ($420/year)</strong> and restricts you to a single user. Need time tracking or multi-user access? You're pushed to "Essentials" at <strong>$65/month ($780/year)</strong> or "Plus" at <strong>$99/month ($1,188/year)</strong>—not including payroll or transaction fees.</li>
        <li><strong>Xero:</strong> While the "Early" tier appears affordable at ~$20/month, it caps you at an absurd <strong>limit of only 20 invoices per month</strong>. A growing business is forced into the "Growing" tier at <strong>$47/month ($564/year)</strong> or "Established" at <strong>$80/month ($960/year)</strong>.</li>
        <li><strong>ScanGo Invoice:</strong> 
          <ul>
            <li><strong>Free Plan:</strong> <strong>$0/month</strong> for up to 3 invoices every month and 1 active project, complete with AI Voice-to-Invoice, Stripe payments with 0% ScanGo platform fees, client directories, and catalog items. No credit card required.</li>
            <li><strong>Pro Plan:</strong> <strong>$12/month</strong> (or <strong>$120/year</strong> — 2 months free) for unlimited invoices, unlimited projects, receipt photo capture, automated payment reminders, up to 2 seats, and 0% ScanGo platform fees.</li>
            <li><strong>Team Plan:</strong> <strong>$29/month</strong> (or <strong>$290/year</strong>) for growing crews — unlimited crew seats, 0% ScanGo platform fees, and VIP priority support.</li>
          </ul>
        </li>
      </ul>
      <p>Choosing ScanGo puts <strong>$300 to $900+ back into your business bank account every single year</strong>—money that belongs in your marketing, tools, or bottom line.</p>

      <h2>3. Built for the Field: "Reclaiming Your Sunday Nights"</h2>
      <p>Because legacy accounting platforms are clunky on mobile devices, most contractors and freelancers delay billing until the weekend. We call this the <em>"Sunday Night Paperwork Trap."</em> You spend your weekend sorting crumpled receipts from your glove compartment, trying to remember what hours you worked last Tuesday, and manually retyping everything into Word or desktop accounting software.</p>
      <p>ScanGo Invoice was built mobile-first so you can finish billing before your truck leaves the job site:</p>
      <ul>
        <li><strong>Mobile Photo Expense Capture:</strong> Snap high-resolution receipt photos right at the supply register. They are saved securely to your project so you never lose a deductible expense.</li>
        <li><strong>On-Site Time Tracking:</strong> Tap to log hours with custom rates per project or service.</li>
        <li><strong>1-Click Project-to-Invoice Bridge:</strong> With one click, your logged hours and supply expenses convert directly into a pre-filled, itemized invoice. <strong>Zero manual re-typing.</strong></li>
      </ul>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">The CPA Secret</span>
          <strong>Keep Invoicing Agile, Hand Clean Data to Your Accountant</strong>
        </div>
        <p>A common misconception is that you must use QuickBooks so your CPA can do your taxes. In reality, most CPAs spend hours fixing client mistakes in QuickBooks caused by miscategorized ledger entries. With ScanGo Invoice, you simply export clean monthly sales, tax collection, and hours summary CSVs or PDFs. Your accountant gets pristine, audit-ready numbers without you having to manage a complex ledger.</p>
      </div>

      <h2>4. Getting Paid on the Spot: Dynamic QR Codes & Text-2-Pay SMS</h2>
      <p>Traditional invoices sent via email take an average of <strong>38 to 45 days</strong> to get paid. Why? Because emails get lost in crowded inboxes, and corporate Net 30 terms encourage clients to sit on your bill.</p>
      <p>ScanGo turns your invoices into instant point-of-sale checkout points:</p>
      <ul>
        <li><strong>Scan-to-Pay QR Codes:</strong> Every invoice dynamically renders a secure Stripe payment QR code. Hold your phone up to the client or hand them the printed invoice. They scan it with their camera and pay via <strong>Apple Pay, Google Pay, or card in 10 seconds</strong>.</li>
        <li><strong>Text-2-Pay (SMS):</strong> Invoices can be texted directly to your client's mobile phone. Text messages enjoy a <strong>98% open rate</strong> and are typically paid in a fraction of the time compared to emailed PDFs.</li>
        <li><strong>Low-Fee ACH Direct Debit:</strong> For high-ticket invoices ($3,000 to $15,000+), card processing fees can eat into profits. ScanGo supports secure ACH bank transfers via Stripe Connect so you keep maximum margins.</li>
      </ul>

      <h2>5. Unlimited Team Seats with Built-In Field Privacy</h2>
      <p>Need your apprentices, crew members, or junior associates to log their job hours and upload supply receipts? QuickBooks and Xero charge steep per-seat fees or force you to upgrade to their highest tiers.</p>
      <p>ScanGo Team ($29/mo) includes <strong>unlimited crew member seats</strong> with zero per-seat fees (and Pro at $12/mo already includes up to 2 seats). Even better, ScanGo features a built-in <strong>Field Crew Privacy Shield</strong>: invited crew members can easily log time and attach expense receipts from their phones, but they are strictly locked out of your invoice history, company revenue totals, client rates, and Stripe financial settings.</p>

      <h2>6. Comprehensive Feature Comparison</h2>
      <div class="comparison-table-wrapper">
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Capability</th>
              <th>ScanGo Invoice</th>
              <th>QuickBooks Online</th>
              <th>Xero</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Starting Price</strong></td>
              <td><strong>$0 / mo (Free Tier)</strong></td>
              <td>~$35 / mo (Simple Start)</td>
              <td>~$20 / mo (20-invoice cap)</td>
            </tr>
            <tr>
              <td><strong>Unlimited Invoicing &amp; Projects</strong></td>
              <td><strong>$12/mo Pro ($120/yr) &bull; $29/mo Team</strong></td>
              <td>$65 to $99+ / month</td>
              <td>$47 to $80+ / month</td>
            </tr>
            <tr>
              <td><strong>Learning Curve</strong></td>
              <td><strong>Zero (< 2 minutes)</strong></td>
              <td>Steep (Accounting jargon)</td>
              <td>Steep (Double-entry rules)</td>
            </tr>
            <tr>
              <td><strong>Scan-to-Pay QR Code</strong></td>
              <td><strong>Native on all templates</strong></td>
              <td>Requires third-party add-on</td>
              <td>Requires third-party plugin</td>
            </tr>
            <tr>
              <td><strong>Text-2-Pay (SMS)</strong></td>
              <td><strong>Native 1-click delivery</strong></td>
              <td>Add-on or third-party CRM</td>
              <td>Third-party integration</td>
            </tr>
            <tr>
              <td><strong>Receipt Photo Capture</strong></td>
              <td><strong>Instant camera upload</strong></td>
              <td>Requires separate app</td>
              <td>Requires separate paid add-on</td>
            </tr>
            <tr>
              <td><strong>1-Click Project to Invoice</strong></td>
              <td><strong>Instant conversion</strong></td>
              <td>Multi-step desktop billing</td>
              <td>Multi-step project workflow</td>
            </tr>
            <tr>
              <td><strong>Team Seats Included</strong></td>
              <td><strong>Unlimited (on Pro)</strong></td>
              <td>1 to 5 (extra fees apply)</td>
              <td>Tier-restricted</td>
            </tr>
            <tr>
              <td><strong>Field Crew Privacy Shield</strong></td>
              <td><strong>Automatic (hides rates/totals)</strong></td>
              <td>Complex custom permissions</td>
              <td>Complex user roles</td>
            </tr>
            <tr>
              <td><strong>Template Quality</strong></td>
              <td><strong>6 Modern Designer Styles</strong></td>
              <td>Rigid Corporate Layouts</td>
              <td>Basic Standard Layouts</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>7. When Do You Actually Need QuickBooks or Xero?</h2>
      <p>We believe in honest software recommendations. QuickBooks and Xero are powerful tools that make complete sense under specific circumstances:</p>
      <ol>
        <li><strong>Multi-Warehouse Physical Inventory:</strong> If you are manufacturing goods and need FIFO/LIFO automated inventory valuation across physical distribution centers.</li>
        <li><strong>Full-Time Dedicated In-House Bookkeeper:</strong> If your company employs a certified CPA who actively balances ledgers and requires double-entry journals daily.</li>
        <li><strong>Complex In-House Payroll:</strong> If you run automated multi-state W-2 payroll natively inside your accounting system.</li>
      </ol>
      <p>If your business does not fit that profile, paying hundreds of dollars every year for enterprise accounting software is simply burning cash.</p>

      <div class="article-summary-card">
        <h3>The Bottom Line</h3>
        <p>Your invoicing software should help you get paid faster—not burden you with endless bookkeeping chores. ScanGo Invoice delivers lightning-fast mobile invoicing, on-site receipt scanning, 1-click project billing, and dynamic Apple Pay QR codes for a fraction of the cost of legacy corporate software.</p>
      </div>
    `
  },
  {
    id: 1,
    slug: 'contractor-same-day-payment-guide',
    title: '8 Ways Trade Contractors Can Get Paid Same-Day on the Job Site',
    subtitle: 'Stop chasing 38-day unpaid invoices. Here is how plumbers, electricians, HVAC techs, and remodelers collect payment before packing up the truck.',
    category: 'Contractor Cash Flow',
    targetAudience: 'Trade Contractors & Field Technicians',
    author: {
      name: 'ScanGo Field Advisory',
      role: 'Trade Operations & Cash Flow',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-09-08',
    readTime: '6 min read',
    tags: ['Contractors', 'Cash Flow', 'Same-Day Pay', 'On-Site Invoicing'],
    metaDescription: 'Learn 8 proven strategies trade contractors use to get paid same-day on the job site. Eliminate 38-day payment cycles with on-site QR codes, text-to-pay, and clear scopes.',
    featured: false,
    content: `
      <p class="lead">The construction and trade industries suffer from an average payment turnaround of <strong>38 to 45 days</strong>. For solo contractors and small crews, that lag creates a vicious cycle: you front thousands of dollars for materials and fuel, finish the job, and then spend your Sunday nights chasing clients for payment.</p>

      <p>Top-earning trade professionals don't wait 30 days. By adopting simple point-of-sale invoicing habits, you can collect 70% to 90% of your receivables before your truck leaves the driveway.</p>

      <h2>1. Establish "Payment Upon Substantial Completion" in Writing</h2>
      <p>Never start a job without establishing payment expectations. If you don't define when payment is due, homeowners and general contractors will default to their own schedule.</p>
      <p>In your initial estimate or work order, clearly specify: <em>"Payment is due upon completion of work before technician departs premises."</em> When clients know upfront that work is billed on-site, having your payment method ready feels natural rather than unexpected.</p>

      <h2>2. Never Leave the Job Site Without Generating the Invoice</h2>
      <p>The moment you step off a job site, your leverage plummets. Once the faucet is working, the lights turn on, or the AC blows cold, your urgency is no longer the customer's urgency.</p>
      <p>Take 90 seconds while sitting in your service vehicle to generate and finalize the invoice before packing away your tools.</p>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">ScanGo Pro Tip</span>
          <strong>Bill While You're Packed Up</strong>
        </div>
        <p>With ScanGo Invoice, you don't need a laptop. Tap to log your labor hours, snap quick photos of supply store receipts, and convert the project into a finalized invoice in under 60 seconds directly from your phone.</p>
      </div>

      <h2>3. Hand the Homeowner an On-Screen Payment QR Code</h2>
      <p>Hardware credit card swipers frequently fail: the Bluetooth disconnects, the battery dies, or the client doesn't want you touching their card. In contrast, everybody knows how to scan a QR code.</p>
      <p>Display an on-screen dynamic Stripe QR code on your phone or tablet. The customer points their smartphone camera at your screen, opens the secure checkout portal, and pays via <strong>Apple Pay, Google Pay, or debit card</strong> in 10 seconds. You receive instant on-screen verification before driving away.</p>

      <h2>4. Use Text-2-Pay (SMS) Instead of Email</h2>
      <p>Email open rates in home services hover around 18%—invoices get buried in spam or overlooked until the weekend. In contrast, <strong>text messages have a 98% open rate</strong> and are typically read within 3 minutes.</p>
      <p>Text the client the direct invoice link while standing with them: <em>"Hi John, I just texted you the invoice for today's circuit installation. You can tap the link to pay with Apple Pay or card whenever you're ready."</em></p>

      <h2>5. Collect Material Deposits for Any Job Over $500</h2>
      <p>Never act as a free bank for your customers. For any job requiring more than $500 in materials or equipment rentals, require a <strong>30% to 50% deposit upfront</strong> to lock in the calendar date.</p>
      <p>This covers your out-of-pocket costs and guarantees client commitment, drastically reducing cancellation rates.</p>

      <h2>6. Itemize Labor and Materials Separately</h2>
      <p>Vague lumpsum invoices trigger payment hesitations. When a client sees "Plumbing repair: $850", they wonder where the money went. When they see:</p>
      <ul>
        <li><strong>Diagnostic & Master Labor (2.5 hrs @ $120/hr):</strong> $300</li>
        <li><strong>OEM Replacement Pressure Relief Valve:</strong> $185</li>
        <li><strong>Copper Piping & High-Temp Fittings:</strong> $75</li>
      </ul>
      <p>They see tangible value and pay without disputing.</p>

      <h2>7. Offer ACH for Large High-Ticket Invoices</h2>
      <p>For roof replacements, major electrical rewiring, or full bathroom remodels totaling $3,000 to $15,000+, credit card processing fees can eat into your margins. Offering ACH Direct Debit allows your clients to pay securely from their checking account with a small fraction of credit card processing costs.</p>

      <h2>8. Automate Friendly Reminders (Stop Feeling Like a Debt Collector)</h2>
      <p>If an invoice isn't paid on-site, never let it sit for two weeks in silence. Set up automated email or text reminders scheduled for Day 3, Day 7, and Day 14. Professional, automated reminders remove the personal awkwardness of asking for money.</p>

      <div class="article-summary-card">
        <h3>Key Takeaway</h3>
        <p>Getting paid same-day isn't about being pushy—it's about making payment effortless. When you provide on-site QR codes, text-to-pay links, and clear itemized billing, clients appreciate the modern convenience, and your cash flow stays strong.</p>
      </div>
    `
  },
  {
    id: 2,
    slug: 'female-entrepreneurs-pricing-invoicing-guide',
    title: 'Closing the Value Gap: The Female Entrepreneur\'s Guide to Confident Pricing & Getting Paid on Time',
    subtitle: 'From creative consultants and event planners to tradeswomen and boutique studio founders: how to stop underbilling, eliminate awkward money talks, and command what you are worth.',
    category: 'Women in Business',
    targetAudience: 'Female Founders, Consultants & Boutique Business Owners',
    author: {
      name: 'ScanGo Business Strategy',
      role: 'Small Business Growth & Operations',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-09-08',
    readTime: '7 min read',
    tags: ['Women in Business', 'Female Entrepreneurs', 'Pricing Strategy', 'Cash Flow', 'Client Boundaries'],
    metaDescription: 'Actionable guide for female entrepreneurs, consultants, and boutique business owners to set firm pricing, stop underbilling, eliminate awkward collection talks, and get paid on time.',
    featured: false,
    content: `
      <p class="lead">Studies continuously highlight that female entrepreneurs and solo founders charge <strong>20% to 28% less</strong> on average than male peers for identical services, while waiting nearly twice as long to follow up on late invoices. This isn't a competence gap—it's a boundary and process gap.</p>

      <p>Whether you're running a boutique design studio, an interior styling firm, an electrical contracting business, or a management consultancy, establishing professional invoicing systems is the fastest way to eradicate underbilling and command respect.</p>

      <h2>1. The "Discount Reflex": Why Giving Unasked Discounts Hurts Your Credibility</h2>
      <p>Many founders feel a reflexive urge to preemptively soften their price when presenting an estimate: <em>"Usually this is $2,500, but I can do it for $1,900 for you!"</em></p>
      <p>Preemptive discounts signal insecurity about your deliverables. Clients subconsciously believe that if you can cut your price by 25% without changing the scope, your original price was arbitrary. <strong>Quote your full value with clarity and let the silence do the selling.</strong> If a client's budget is lower, adjust the scope of deliverables—never discount your hourly rate.</p>

      <h2>2. Never Apologize for Your Invoice</h2>
      <p>Notice the language you use when delivering an invoice. Phrases like:</p>
      <ul>
        <li>❌ <em>"Sorry for the delay in sending this over!"</em></li>
        <li>❌ <em>"Just wanted to humbly check if you might have had a chance to look at this?"</em></li>
        <li>❌ <em>"I hope this pricing feels okay to you."</em></li>
      </ul>
      <p>Shift to direct, courteous, professional statements:</p>
      <ul>
        <li>✅ <em>"Attached is Invoice #1042 for our completed brand strategy sprint. You can click the link below to pay via Apple Pay or card. Thank you for a wonderful collaboration!"</em></li>
      </ul>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">ScanGo Pro Tip</span>
          <strong>Let the Software Handle the Money Talk</strong>
        </div>
        <p>When you use a polished, agency-quality invoice template with embedded Apple Pay and Stripe checkout, the transaction feels official and impersonal. The software sets the tone: payment is standard procedure, not a favor.</p>
      </div>

      <h2>3. Transition from Post-Project Billing to 50% Milestones</h2>
      <p>Waiting until 100% of a project is delivered before sending an invoice exposes you to scope creep and delayed reviews. Shift to a structured milestone schedule:</p>
      <ul>
        <li><strong>50% Retainer / Project Deposit:</strong> Due prior to booking calendar time or beginning discovery.</li>
        <li><strong>25% Midpoint Review:</strong> Due upon delivery of initial proofs, drafts, or rough-in phase.</li>
        <li><strong>25% Final Balance:</strong> Due upon completion prior to releasing final high-resolution assets, production files, or code.</li>
      </ul>
      <p>This structure guarantees that your business is never cash-negative while performing client work.</p>

      <h2>4. Replace "Net 30" with "Due Upon Receipt"</h2>
      <p>Small businesses and solo practitioners cannot afford to act as credit lines for corporate clients. Unless you are dealing with an established enterprise procurement department with mandatory terms, default your standard payment terms to <strong>Due on Receipt</strong>.</p>
      <p>When clients know an invoice is due immediately, their accounting department processes it in the next weekly check or card run rather than shelving it for 30 days.</p>

      <h2>5. Track "Hidden Minutes" (The Unbilled $10,000)</h2>
      <p>Female service providers report spending an average of 4.2 hours per week on "quick phone questions," unscheduled revisions, and client advisory messages that never appear on an invoice.</p>
      <p>At an hourly rate of $95, that equals <strong>over $20,000 in unbilled annual labor</strong>. Log every project session, client conference, and supply run. Even if you choose to mark an item as "Complimentary Courtesy Review" on the invoice, showing the client that the time was expended preserves your value.</p>

      <h2>6. Present Modern, High-End Payment Methods</h2>
      <p>Nothing stalls payment like asking a client to mail a physical paper check or manually copy bank routing numbers. When you provide modern payment choices—<strong>Apple Pay, Google Pay, credit cards, or instant direct debit</strong>—clients can pay the instant they open your invoice on their smartphone.</p>

      <div class="article-summary-card">
        <h3>The Mindset Shift</h3>
        <p>Invoicing is not asking for permission—it is presenting the bill for value already delivered. When you price confidently, set clear terms, and make payment effortless, you build a sustainable, respected, and highly profitable business.</p>
      </div>
    `
  },
  {
    id: 3,
    slug: 'net-30-vs-due-on-receipt',
    title: 'Net 30 vs. Due on Receipt: Which Invoice Terms Actually Get You Paid?',
    subtitle: 'Why traditional 30-day payment terms crush small business cash flow—and the exact wording to use on your invoices to get paid in under 48 hours.',
    category: 'Payment Strategy',
    targetAudience: 'Small Business Owners, Contractors & Freelancers',
    author: {
      name: 'ScanGo Financial Desk',
      role: 'Billing & Cash Flow Strategy',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-09-08',
    readTime: '5 min read',
    tags: ['Invoicing', 'Payment Terms', 'Net 30', 'Cash Flow', 'Business Finance'],
    metaDescription: 'Compare Net 30 vs Due on Receipt payment terms for small businesses and contractors. Discover why Net 30 delays payments and how to use Due on Receipt to get paid faster.',
    featured: false,
    content: `
      <p class="lead">If you ask ten small business owners why they put "Net 30" on their invoices, nine of them will say: <em>"Because that's what everybody else does."</em> But Net 30 was invented by manufacturing conglomerates in the 1970s—not for modern service contractors, tradespeople, or independent operators.</p>

      <p>Choosing the wrong payment terms can mean the difference between a thriving cash-flow balance and struggling to make payroll.</p>

      <h2>What Does Net 30 Actually Mean?</h2>
      <p><strong>Net 30</strong> means the client has 30 calendar days from the invoice date to deliver payment. In practice, however, Net 30 rarely means 30 days:</p>
      <ul>
        <li>Clients often don't open the invoice until Day 10.</li>
        <li>Their accounting department only runs checks on the 1st and 15th of the month.</li>
        <li>If an invoice arrives on Day 12, it might not be processed until Day 45 or 50.</li>
      </ul>
      <p>Industry data shows that invoices with Net 30 terms are paid, on average, <strong>in 43 days</strong>.</p>

      <h2>What Does "Due Upon Receipt" Mean?</h2>
      <p><strong>Due Upon Receipt</strong> means the invoice is due immediately upon being received by the client. It establishes immediate urgency and signifies that services have been rendered and payment is expected now.</p>
      <p>Invoices marked "Due Upon Receipt" with embedded online payment links are paid, on average, in <strong>under 3.2 days</strong>—with over 45% paid within the first 6 hours.</p>

      <div class="comparison-table-wrapper">
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Factor</th>
              <th>Due Upon Receipt</th>
              <th>Net 30</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Average Days to Pay</strong></td>
              <td>1 to 3 days</td>
              <td>38 to 45 days</td>
            </tr>
            <tr>
              <td><strong>Best Suited For</strong></td>
              <td>Contractors, freelancers, repair services, field trades</td>
              <td>Large enterprise corporations, government contracts</td>
            </tr>
            <tr>
              <td><strong>Cash Flow Impact</strong></td>
              <td>Immediate liquidity to cover fuel, payroll, materials</td>
              <td>You float the client a free 30-day loan</td>
            </tr>
            <tr>
              <td><strong>Client Perception</strong></td>
              <td>Modern, consumer-friendly, clear expectations</td>
              <td>Corporate, bureaucratic, low urgency</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>When Should You Actually Use Net 30?</h2>
      <p>Net 30 has a legitimate role under specific business conditions:</p>
      <ol>
        <li><strong>Commercial Corporate Clients:</strong> Fortune 500 companies and enterprise procurement offices often have rigid Accounts Payable workflows and refuse shorter terms.</li>
        <li><strong>High-Volume Recurring Orders:</strong> When billing a distributor who places 10 purchase orders a week, consolidating into a monthly Net 30 statement reduces accounting overhead.</li>
        <li><strong>Early Payment Discount Incentives (2/10 Net 30):</strong> Offering a 2% discount if paid within 10 days, otherwise full balance due in 30 days.</li>
      </ol>

      <h2>How to Politely Transition Clients from Net 30 to Due on Receipt</h2>
      <p>If you have existing clients accustomed to Net 30, you don't have to cause friction. Send a simple update notice:</p>
      <blockquote>
        "Hi [Client Name], we have updated our billing platform to provide instant online payments via Apple Pay, Google Pay, and credit card. Moving forward, invoices will be due upon receipt to allow our team to maintain fast scheduling and material delivery. Thank you for your continued partnership!"
      </blockquote>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">ScanGo Pro Tip</span>
          <strong>Combine Due on Receipt with 1-Click Pay</strong>
        </div>
        <p>When you set an invoice to "Due on Receipt" in ScanGo Invoice, the recipient receives a clear payment badge alongside an instant payment link and QR code, removing any friction to pay immediately on their phone.</p>
      </div>
    `
  },
  {
    id: 4,
    slug: 'accept-mobile-payments-without-terminal',
    title: 'How to Accept Credit Card Payments Without a Machine (No Card Reader Needed)',
    subtitle: 'The 4 fastest ways to accept credit cards, Apple Pay, Google Pay, and $5-capped ACH directly from your phone—without buying a $400 POS terminal or Bluetooth card reader.',
    category: 'Mobile Payments',
    targetAudience: 'Contractors, Mobile Service Providers & Small Businesses',
    author: {
      name: 'ScanGo Product Team',
      role: 'Payments & Platform Engineering',
      avatar: '/Logo_fav.png'
    },
    publishedAt: '2026-09-08',
    updatedAt: '2026-12-30',
    readTime: '6 min read',
    tags: ['No Card Machine', 'Mobile Payments', 'QR Code Payments', 'Text-2-Pay SMS', '0% Platform Fee', 'Stripe Connect'],
    metaDescription: 'Learn how to accept credit card payments without a machine or card reader. Compare Scan-to-Pay QR codes, Text-2-Pay SMS links, mobile wallets, and $5-capped ACH with 0% ScanGo platform fees.',
    featured: false,
    faqs: [
      {
        question: 'Can I accept credit card payments on my phone without a card machine?',
        answer: 'Yes. You do not need a credit card machine, POS terminal, or Bluetooth dongle. With ScanGo Invoice and Stripe Connect, you generate a secure Scan-to-Pay QR code or Text-2-Pay SMS payment link right from your phone so customers can pay with any credit/debit card, Apple Pay, Google Pay, or ACH bank transfer.'
      },
      {
        question: 'What is the cheapest way to accept credit card payments without a terminal?',
        answer: 'Using a 0% platform-fee invoicing app connected directly to Stripe is typically the lowest-cost option. ScanGo Invoice charges 0% platform fees on every plan (Free, Pro, and Team), so you pay only Stripe’s standard processing rates (2.9% + $0.30 for cards, or 0.8% capped at $5 flat for US ACH bank transfers)—lower than Square Free (3.3% + $0.30 cards, 1% uncapped ACH) and Wave Starter (2.9% + $0.60 cards, 1% ACH).'
      },
      {
        question: 'Do my customers need to download an app or create an account to pay?',
        answer: 'No. Customers simply point their phone camera at your on-screen QR code or tap the payment link you text or email them. It opens a secure Stripe checkout page directly in Safari or Chrome where they can pay in seconds.'
      },
      {
        question: 'Is accepting credit cards by QR code or payment link secure?',
        answer: 'Yes. Payments are processed end-to-end by PCI-DSS Level 1 compliant Stripe checkout with Apple Pay/Google Pay biometric verification and encrypted card tokenization. Neither you nor ScanGo Invoice ever stores raw card numbers.'
      },
      {
        question: 'How fast do credit card and ACH payouts hit my bank account?',
        answer: 'Funds settle directly from Stripe to your linked business bank account—typically within 2 business days for standard card payouts (or faster once your Stripe account establishes payout history).'
      },
      {
        question: 'Can I start accepting card payments without a machine for free?',
        answer: 'Yes. ScanGo Invoice’s Free plan ($0/month, no credit card required) includes 3 invoices per month, 1 active project, AI Voice-to-Invoice, Scan-to-Pay QR codes, Text-2-Pay SMS, and 0% ScanGo platform fees.'
      }
    ],
    content: `
      <p class="lead"><strong>Yes—you can accept credit card payments right from your phone without a card machine, POS terminal, or Bluetooth reader.</strong> Instead of paying $300–$500 for hardware that loses battery on the job site, modern invoicing tools let customers pay instantly using a <strong>Scan-to-Pay QR code</strong>, a <strong>Text-2-Pay SMS link</strong>, or <strong>Apple Pay &amp; Google Pay</strong> directly on their own smartphone.</p>

      <p>Whether you are a <a href="/contractor-invoicing">trade contractor</a> standing in a homeowner’s driveway, a mobile technician, or a solo service pro billing remotely, skipping the card machine saves hardware costs, speeds up checkout, and keeps you from chasing unpaid invoices weeks later.</p>

      <h2>4 Ways to Accept Credit Card Payments Without a Machine</h2>
      <p>When a customer is ready to pay by card and you don’t carry a physical terminal, here are the four most reliable hardware-free methods:</p>
      <ul>
        <li><strong>1. In-Person Scan-to-Pay QR Codes (Fastest On-Site):</strong> Generate an invoice on your phone and show the dynamic QR code on your screen. Your customer scans it with their camera and pays in 10 seconds with Apple Pay, Google Pay, or any credit/debit card.</li>
        <li><strong>2. Text-2-Pay SMS Payment Links (Best Remote or Follow-Up):</strong> Text a secure checkout link straight to your client’s phone. They tap the link, complete payment from anywhere, and automatically receive a text receipt.</li>
        <li><strong>3. Branded Email Invoices With a "Pay Now" Button:</strong> Send a clean PDF invoice with an embedded clickable payment link and scannable QR code so office managers or homeowners can pay from desktop or mobile.</li>
        <li><strong>4. Low-Fee ACH Bank Transfers (Best for $1,500+ Jobs):</strong> Offer US ACH Direct Debit right alongside cards on the same checkout page—cutting fees from $145+ down to <strong>$5 flat</strong> on a $5,000 invoice.</li>
      </ul>

      <h2>Card Machine vs. No-Machine Payment Options Compared</h2>
      <p>Not all "no-machine" options charge the same processing rates. Many platforms advertise free software while quietly marking up your card and ACH rates. Here is how hardware terminals compare against <a href="/blog/scango-vs-square-vs-wave-invoicing-fees">Square Free, Wave Starter, and ScanGo Invoice’s 0% platform fee</a>:</p>

      <div class="responsive-fee-table-wrap">
        <table class="responsive-fee-table">
          <thead>
            <tr>
              <th>Payment Method</th>
              <th>Hardware Cost</th>
              <th>Online Card Rate</th>
              <th>$5,000 ACH Fee</th>
              <th class="col-scango">Best For</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Method"><strong>POS Card Machine</strong> (e.g. Square Terminal)</td>
              <td data-label="Hardware">$299–$500+</td>
              <td data-label="Card Rate">2.6% + 10&cent; (in-person)</td>
              <td data-label="$5,000 ACH">$50.00 (1% uncapped)</td>
              <td data-label="Best For">Fixed retail counters</td>
            </tr>
            <tr>
              <td data-label="Method"><strong>Square Free Invoice Link</strong></td>
              <td data-label="Hardware">$0</td>
              <td data-label="Card Rate">3.3% + 30&cent;</td>
              <td data-label="$5,000 ACH">$50.00 (1% uncapped)</td>
              <td data-label="Best For">Occasional links (higher fees)</td>
            </tr>
            <tr>
              <td data-label="Method"><strong>Wave Starter Invoice Link</strong></td>
              <td data-label="Hardware">$0</td>
              <td data-label="Card Rate">2.9% + 60&cent;</td>
              <td data-label="$5,000 ACH">$50.00 (1% uncapped)</td>
              <td data-label="Best For">Basic desktop billing</td>
            </tr>
            <tr>
              <td data-label="Method"><strong>ScanGo Invoice (QR + Text-2-Pay SMS)</strong></td>
              <td data-label="Hardware" class="col-scango"><strong>$0</strong></td>
              <td data-label="Card Rate" class="col-scango"><strong>2.9% + 30&cent;</strong> (0% platform fee)</td>
              <td data-label="$5,000 ACH" class="col-scango"><strong>$5.00 flat</strong> (0.8% capped at $5)</td>
              <td data-label="Best For" class="col-scango"><strong>Field pros, trades &amp; mobile businesses</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>How Scan-to-Pay Replaces a Card Machine in 3 Steps</h2>
      <p>Every modern iPhone and Android camera scans QR codes natively, and over 85% of smartphone users already have <strong>Apple Pay or Google Pay</strong> saved with Face ID or fingerprint checkout. Here is what your phone screen looks like when collecting payment on-site with ScanGo Invoice:</p>

      <div class="inline-demo-card">
        <div class="inline-demo-visual">
          <img src="/Scan2Pay.jpeg" alt="ScanGo Invoice full-screen Scan-to-Pay QR payment screen showing Apple Pay, Google Pay, Card, and ACH options" class="qr-preview-img" loading="lazy" />
        </div>
        <div class="inline-demo-body">
          <div class="pro-tip-header">
            <span class="pro-tip-badge">No Machine Required</span>
            <strong>Live On-Site Checkout in 60 Seconds</strong>
          </div>
          <ol>
            <li><strong>Create or Speak Your Invoice:</strong> Tap the mic with <strong>AI Voice-to-Invoice</strong> (e.g., <em>"Invoice Sam Jackson for 4 hrs exterior trim at $85/hr and $88 paint supplies"</em>) or pick saved items in seconds.</li>
            <li><strong>Show QR or Tap Text-2-Pay:</strong> Open the full-screen QR terminal on your phone—or send an instant SMS payment link directly to the client’s smartphone.</li>
            <li><strong>Get Paid Directly via Stripe:</strong> Your client approves with Apple Pay, Google Pay, Credit Card, or ACH. Your invoice flips to <strong>Paid</strong> immediately and funds deposit straight to your bank.</li>
          </ol>
          <div class="inline-demo-actions">
            <a href="/pay/demo" class="inline-btn-demo">Try Live Payment Demo &rarr;</a>
            <a href="/register" class="inline-btn-free">Start Free &mdash; 0% Platform Fees</a>
          </div>
        </div>
      </div>

      <h2>Why Hardware Card Machines Slow Mobile Businesses Down</h2>
      <ul>
        <li><strong>Dead Batteries at the Worst Moment:</strong> Dedicated card terminals always seem to die right when a homeowner is ready to pay a $1,200 invoice.</li>
        <li><strong>Bluetooth Pairing Failures:</strong> Phone OS updates and weak job-site cell service constantly break connections between pocket card dongles and apps.</li>
        <li><strong>Upfront Hardware &amp; Replacement Costs:</strong> Terminals cost hundreds upfront—and one drop on concrete or rainstorm in the truck bed means buying another one.</li>
        <li><strong>Higher Customer Trust on Their Own Device:</strong> Many clients prefer tapping Apple Pay or entering their card on a verified Stripe checkout page on their <em>own</em> phone rather than handing their physical card to a stranger’s dongle.</li>
      </ul>

      <h2>Cut Fees From $145+ Down to $5 Flat on Big Jobs With ACH</h2>
      <p>Credit cards are unbeatable for speed on $150–$1,000 service calls, but on high-ticket jobs ($2,000–$10,000+), standard card fees (2.9% + $0.30) add up fast—a <strong>$5,000 invoice costs $145.30</strong> in card processing alone.</p>
      <p>Because ScanGo Invoice connects directly to <a href="/stripe-setup-guide">Stripe Connect</a> with <strong>0% ScanGo platform fees</strong> on every plan (Free, Pro, and Team), Stripe’s native <strong>0.8% ACH fee capped at $5.00</strong> stays completely intact. On a $5,000 remodel, roofing, HVAC, or consulting invoice:</p>
      <ul>
        <li><strong>Credit Card (2.9% + 30&cent;):</strong> $145.30 fee</li>
        <li><strong>Square / Wave ACH (1% uncapped):</strong> $50.00 fee</li>
        <li><strong>ScanGo Invoice ACH (0% platform fee + Stripe $5 cap):</strong> <strong>$5.00 flat</strong> &mdash; saving you <strong>$45 vs. Square/Wave</strong> and <strong>$140+ vs. cards</strong> on a single job.</li>
      </ul>

      <div class="pro-tip-box">
        <div class="pro-tip-header">
          <span class="pro-tip-badge">Start for $0/Month</span>
          <strong>Zero Monthly Commitment, 0% Platform Fees</strong>
        </div>
        <p>You can test ScanGo Invoice on your next 3 jobs for free—no credit card required and no card machine to buy. The Free plan includes <strong>3 invoices/month</strong>, <strong>1 active project</strong>, AI Voice-to-Invoice, Scan-to-Pay QR codes, and Text-2-Pay SMS. When you need unlimited invoices, receipt photo capture, or crew seats, compare our simple <a href="/pricing">Pro ($12/mo) and Team ($29/mo) plans</a>.</p>
      </div>
    `
  }
];

export function getAllPosts() {
  return blogPosts;
}

export function getPostBySlug(slug) {
  return blogPosts.find((post) => post.slug === slug);
}

export function getCategories() {
  return ['All', ...new Set(blogPosts.map((post) => post.category))];
}

export function getFeaturedPost() {
  return blogPosts.find((post) => post.featured) || blogPosts[0];
}

export function getRelatedPosts(currentSlug, limit = 2) {
  return blogPosts
    .filter((post) => post.slug !== currentSlug)
    .slice(0, limit);
}
