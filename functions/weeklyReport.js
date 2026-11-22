const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
const { Resend } = require("resend");
const { defineString } = require("firebase-functions/params");
const { getUnsubscribeUrl } = require("./unsubscribeHelper");

const resendApiKey = defineString("RESEND_API_KEY");

// Quota & Delivery Parameters
const DAILY_BATCH_LIMIT = 85; // Reserve >= 15 emails/day for transactional alerts under Resend's 100/day limit
const THROTTLE_MS = 200; // Delay between API calls to prevent burst rate limits
const MIN_CYCLE_DAYS = 5.5; // Prevent sending more than once per weekly cycle

const toYYYYMMDD = (date) => {
  if (!date) return '';
  const jsDate = date.toDate ? date.toDate() : (date instanceof Date ? date : new Date(date));
  return isNaN(jsDate.getTime()) ? '' : jsDate.toISOString().split('T')[0];
};

const parseDate = (date) => {
  if (!date) return null;
  const jsDate = date.toDate ? date.toDate() : (date instanceof Date ? date : new Date(date));
  return isNaN(jsDate.getTime()) ? null : jsDate;
};

const { setTimeout: sleep } = require("node:timers/promises");

const getWeekdayInTimezone = (date = new Date(), timeZone = "America/Chicago") => {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short"
  }).format(date); // 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
};

/**
 * Builds the full HTML body and subject line for a weekly report email.
 */
const buildWeeklyReportEmail = ({
  user,
  userId,
  isSubscribed,
  paidLastWeek,
  dueThisWeek,
  overdueInvoices,
  totalPaid,
  totalDue,
  totalOverdue,
  hasActivity
}) => {
  const userName = user.name || "Customer";
  const unsubscribeUrl = getUnsubscribeUrl(userId);

  let contentHtml = "";

  if (hasActivity) {
    const paidItemsHtml = paidLastWeek.length > 0
      ? paidLastWeek.map(invoice => `<li style="margin-bottom: 8px;">💰 <strong>Invoice #${invoice.invoiceNumber || 'Draft'}:</strong> $${(Number(invoice.total) || 0).toFixed(2)}</li>`).join('')
      : "<li style=\"color: #94a3b8;\">No invoices were marked as paid in the last 7 days.</li>";

    const dueItemsHtml = dueThisWeek.length > 0
      ? dueThisWeek.map(invoice => `<li style="margin-bottom: 8px;">⏳ <strong>Invoice #${invoice.invoiceNumber || 'Draft'}:</strong> $${(Number(invoice.total) || 0).toFixed(2)} <span style="color: #94a3b8;">(Due: ${invoice.dueDate || 'Soon'})</span></li>`).join('')
      : "<li style=\"color: #94a3b8;\">No invoices are due in the next 7 days.</li>";

    const overdueItemsHtml = overdueInvoices.map(inv => {
      const clientPart = inv.clientName ? ` (${inv.clientName})` : '';
      const overdueLabel = inv.daysOverdue > 0
        ? `<span style="color: #fca5a5; font-size: 12px; margin-left: 6px; font-weight: 600;">[${inv.daysOverdue} day${inv.daysOverdue === 1 ? '' : 's'} overdue]</span>`
        : `<span style="color: #fca5a5; font-size: 12px; margin-left: 6px; font-weight: 600;">[Past due]</span>`;
      return `<li style="margin-bottom: 8px;">🚨 <strong>Invoice #${inv.invoiceNumber || 'Draft'}${clientPart}:</strong> $${(Number(inv.total) || 0).toFixed(2)} &bull; <span style="color: #cbd5e1;">Due: ${inv.dueDate || 'Past Due'}</span> ${overdueLabel}</li>`;
    }).join('');

    const overdueCardHtml = overdueInvoices.length > 0
      ? `
        <div style="flex: 1; min-width: 130px; background-color: #1e293b; padding: 18px 14px; border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.35); text-align: center;">
          <p style="color: #fca5a5; font-size: 12px; margin: 0 0 6px 0; text-transform: uppercase; font-weight: 600;">⚠️ Overdue</p>
          <p style="color: #f87171; font-size: 22px; font-weight: 700; margin: 0;">$${totalOverdue.toFixed(2)}</p>
        </div>
      `
      : "";

    const overdueSectionHtml = overdueInvoices.length > 0
      ? `
        <div style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(185, 28, 28, 0.08) 100%); border: 1px solid rgba(239, 68, 68, 0.35); padding: 22px; border-radius: 10px; margin: 24px 0;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background-color: #ef4444; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">ACTION REQUIRED</span>
              <h2 style="color: #f87171; font-size: 17px; margin: 0; font-weight: 700;">Overdue Invoices (${overdueInvoices.length})</h2>
            </div>
            <span style="color: #fca5a5; font-size: 13px; font-weight: 600;">Total: $${totalOverdue.toFixed(2)}</span>
          </div>
          <p style="color: #e2e8f0; font-size: 13.5px; line-height: 1.5; margin: 0 0 14px 0;">
            The following invoices have passed their payment due date. Send a reminder today to keep your cash flow moving:
          </p>
          <ul style="color: #cbd5e1; font-size: 14px; line-height: 1.7; margin: 0 0 18px 0; padding-left: 20px;">
            ${overdueItemsHtml}
          </ul>
          <a href="https://scangoinvoice.com/invoices" style="display: inline-block; background: #dc2626; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: 13.5px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
            Review &amp; Remind in Dashboard &rarr;
          </a>
        </div>
      `
      : "";

    contentHtml = `
      <div style="display: flex; gap: 12px; margin: 24px 0; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 130px; background-color: #1e293b; padding: 18px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0 0 6px 0; text-transform: uppercase; font-weight: 600;">Paid Last 7 Days</p>
          <p style="color: #34d399; font-size: 22px; font-weight: 700; margin: 0;">$${totalPaid.toFixed(2)}</p>
        </div>
        <div style="flex: 1; min-width: 130px; background-color: #1e293b; padding: 18px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); text-align: center;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0 0 6px 0; text-transform: uppercase; font-weight: 600;">Due Next 7 Days</p>
          <p style="color: #60a5fa; font-size: 22px; font-weight: 700; margin: 0;">$${totalDue.toFixed(2)}</p>
        </div>
        ${overdueCardHtml}
      </div>

      ${overdueSectionHtml}

      <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; margin: 20px 0; border: 1px solid rgba(255,255,255,0.05);">
        <h2 style="color: #f8fafc; font-size: 17px; margin-top: 0; margin-bottom: 14px; font-weight: 600;">Invoices Paid Last Week (${paidLastWeek.length})</h2>
        <ul style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin: 0; padding-left: 20px;">
          ${paidItemsHtml}
        </ul>
      </div>
      
      <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; margin: 20px 0; border: 1px solid rgba(255,255,255,0.05);">
        <h2 style="color: #f8fafc; font-size: 17px; margin-top: 0; margin-bottom: 14px; font-weight: 600;">Invoices Due This Week (${dueThisWeek.length})</h2>
        <ul style="color: #cbd5e1; font-size: 14px; line-height: 1.6; margin: 0; padding-left: 20px;">
          ${dueItemsHtml}
        </ul>
      </div>
    `;
  } else {
    // "All Caught Up" + Smart Re-engagement Summary
    contentHtml = `
      <div style="background-color: #1e293b; padding: 32px 24px; border-radius: 12px; margin: 24px 0; border: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <div style="font-size: 40px; margin-bottom: 12px;">🎉</div>
        <h2 style="color: #f8fafc; font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">You're All Caught Up!</h2>
        <p style="color: #94a3b8; font-size: 15px; margin: 0 0 20px 0; line-height: 1.6;">
          No client invoices were paid, no balances are overdue, and no invoices are currently due in the upcoming 7 days.
        </p>
        
        <div style="background: rgba(96, 165, 250, 0.08); border: 1px solid rgba(96, 165, 250, 0.2); border-radius: 8px; padding: 18px; text-align: left; margin: 16px 0 24px 0;">
          <p style="color: #60a5fa; font-size: 12px; font-weight: 700; margin: 0 0 6px 0; text-transform: uppercase; letter-spacing: 0.5px;">💡 Weekly Cash Flow Pro-Tip</p>
          <p style="color: #e2e8f0; font-size: 14px; line-height: 1.6; margin: 0;">
            Invoices with clear, itemized line descriptions are <strong>3x less likely</strong> to be delayed by client questions. Adding brief project details and due dates upfront helps clients approve and pay faster!
          </p>
        </div>

        <a href="https://scangoinvoice.com/invoice/new" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 15px;">
          + Create New Invoice
        </a>
      </div>
    `;
  }

  // Pro Upsell Banner for Free Tier
  let upsellHtml = "";
  if (!isSubscribed) {
    upsellHtml = `
      <div style="background: linear-gradient(135deg, rgba(37, 99, 235, 0.12) 0%, rgba(99, 102, 241, 0.15) 100%); border: 1px solid rgba(96, 165, 250, 0.25); padding: 22px; border-radius: 10px; margin: 28px 0; text-align: left;">
        <div style="margin-bottom: 8px;">
          <span style="background-color: #3b82f6; color: #ffffff; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">PRO UPGRADE</span>
          <span style="color: #f8fafc; font-size: 16px; font-weight: 600; margin-left: 8px;">Put Payment Follow-Ups On Autopilot</span>
        </div>
        <p style="color: #cbd5e1; font-size: 13.5px; line-height: 1.5; margin: 8px 0 16px 0;">
          Never chase late payments manually again. ScanGo Pro sends automated email reminders before and after due dates, captures receipt expenses with AI, and tracks billable hours.
        </p>
        <a href="https://scangoinvoice.com/pricing" style="display: inline-block; background: #3b82f6; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: 13.5px;">
          Upgrade to Pro ($9/mo) &rarr;
        </a>
      </div>
    `;
  }

  const emailHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #111d2f; color: #ffffff; padding: 36px 28px; border-radius: 12px; border: 1px solid #1e293b;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px; border-bottom: 1px solid #1e293b; padding-bottom: 16px;">
        <tr>
          <td style="vertical-align: middle; width: 46px; padding-right: 12px;">
            <a href="https://scangoinvoice.com/dashboard" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              <img src="https://scangoinvoice.com/Logo.png" alt="ScanGo Invoice" width="38" height="38" style="display: block; width: 38px; height: 38px; border: 0;" />
            </a>
          </td>
          <td style="vertical-align: middle;">
            <h1 style="color: #60a5fa; margin: 0; font-size: 21px; font-weight: 700;">Weekly Invoice Report 📊</h1>
            <p style="color: #94a3b8; font-size: 13px; margin: 4px 0 0 0;">ScanGo Invoice Weekly Financial Pulse</p>
          </td>
          ${isSubscribed ? '<td align="right" style="vertical-align: middle;"><span style="background: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4); padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; white-space: nowrap;">⭐ PRO SUBSCRIBER</span></td>' : ''}
        </tr>
      </table>

      <p style="font-size: 15px; line-height: 1.6; color: #e2e8f0; margin-bottom: 8px;">
        Hi ${userName},
      </p>
      <p style="font-size: 14.5px; line-height: 1.6; color: #94a3b8; margin-top: 0;">
        Here is your weekly summary of invoice cash flow and upcoming receivables.
      </p>

      ${contentHtml}

      ${upsellHtml}

      <div style="text-align: center; margin-top: 32px;">
        <a href="https://scangoinvoice.com/dashboard" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);">
          View Full Dashboard
        </a>
      </div>

      <hr style="border: none; border-top: 1px solid #1e293b; margin: 36px 0 24px 0;">
      
      <p style="font-size: 12.5px; color: #64748b; text-align: center; line-height: 1.6; margin: 0 0 12px 0;">
        Need assistance? Reply to this email or reach us at <a href="mailto:support@scangoinvoice.com" style="color: #60a5fa; text-decoration: none;">support@scangoinvoice.com</a>.<br>
        &copy; ${new Date().getFullYear()} ScanGo Invoice. All rights reserved.
      </p>

      <p style="font-size: 12px; color: #64748b; text-align: center; margin: 0;">
        You are receiving this because you have an active ScanGo Invoice account.<br>
        <a href="${unsubscribeUrl}" style="color: #94a3b8; text-decoration: underline;">Unsubscribe from weekly reports</a> &bull;
        <a href="https://scangoinvoice.com/settings" style="color: #94a3b8; text-decoration: underline;">Manage Notification Preferences</a>
      </p>
    </div>
  `;

  let emailSubject = "Weekly Report: You're all caught up! 🎉";
  if (overdueInvoices.length > 0) {
    const countLabel = overdueInvoices.length === 1 ? "1 Overdue Invoice" : `${overdueInvoices.length} Overdue Invoices`;
    emailSubject = `Weekly Report: Action Required on ${countLabel} ⚠️`;
  } else if (hasActivity) {
    emailSubject = "Your Weekly Invoice Report 📊";
  }

  return { emailSubject, emailHtml, unsubscribeUrl };
};

/**
 * Scheduled Cloud Function running Monday, Tuesday, and Wednesday at 08:00 AM Central Time.
 * Staggers delivery to stay well under Resend's 100 email/day limit:
 * - Mondays: Sends to users who have active invoice activity (paid, upcoming due, or overdue).
 * - Tuesdays: Sends "All Caught Up" emails to users with zero activity, plus any active overflow.
 * - Wednesdays: Serves as an automatic overflow catchup buffer if user base scales past daily caps.
 */
exports.sendWeeklyReport = onSchedule({
  schedule: "0 8 * * 1,2,3",
  timeZone: "America/Chicago",
  timeoutSeconds: 300,
  memory: "512MiB"
}, async (_event) => {
  const apiKey = resendApiKey.value();
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured. Aborting weekly report execution.");
    return;
  }

  const resend = new Resend(apiKey);

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const oneWeekAgo = new Date(startOfToday);
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const oneWeekFromNow = new Date(startOfToday);
  oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
  oneWeekFromNow.setHours(23, 59, 59, 999);

  const weekday = getWeekdayInTimezone(today, "America/Chicago");
  const isMonday = weekday === "Mon";
  const isTuesday = weekday === "Tue";

  console.log(`[WeeklyReport] Execution started on ${weekday} (Central Time). Daily Batch Limit: ${DAILY_BATCH_LIMIT}.`);

  const usersSnapshot = await admin.firestore().collection("users").get();
  console.log(`[WeeklyReport] Total users in system: ${usersSnapshot.docs.length}`);

  let skippedNoEmail = 0;
  let skippedOptOut = 0;
  let skippedRecent = 0;

  const eligibleUsers = [];

  for (const userDoc of usersSnapshot.docs) {
    const user = userDoc.data();
    const userId = userDoc.id;

    if (!user.email) {
      skippedNoEmail++;
      continue;
    }

    if (user.weeklyReportOptOut === true) {
      skippedOptOut++;
      continue;
    }

    // Idempotence check: Skip if user received a weekly report within the current weekly cycle
    const lastSent = user.lastWeeklyReportSentAt ? parseDate(user.lastWeeklyReportSentAt) : null;
    if (lastSent) {
      const diffMs = today.getTime() - lastSent.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      if (diffDays < MIN_CYCLE_DAYS) {
        skippedRecent++;
        continue;
      }
    }

    eligibleUsers.push({ userDoc, user, userId });
  }

  console.log(`[WeeklyReport] Eligible candidates after filtering: ${eligibleUsers.length} (Skipped recent: ${skippedRecent}, Opted out: ${skippedOptOut}, No email: ${skippedNoEmail})`);

  // Gather invoice metrics for all eligible users to classify activity
  const classifiedCandidates = [];

  for (const item of eligibleUsers) {
    const { userDoc, user, userId } = item;
    const isSubscribed = user.subscriptionStatus === 'active';

    let paidLastWeekSnapshot;
    let unpaidSnapshot;

    try {
      paidLastWeekSnapshot = await admin.firestore().collection("invoices")
        .where("userId", "==", userId)
        .where("status", "==", "paid")
        .where("paidAt", ">=", oneWeekAgo)
        .where("paidAt", "<=", today)
        .get();
    } catch (error) {
      console.error(`Error fetching paid invoices for user ${userId}:`, error);
      paidLastWeekSnapshot = { docs: [] };
    }

    try {
      unpaidSnapshot = await admin.firestore().collection("invoices")
        .where("userId", "==", userId)
        .where("status", "in", ["pending", "Pending", "overdue", "Overdue", "sent", "Sent"])
        .get();
    } catch (error) {
      console.error(`Error fetching unpaid invoices with IN query for user ${userId}:`, error);
      try {
        const allInvoicesSnapshot = await admin.firestore().collection("invoices")
          .where("userId", "==", userId)
          .get();
        unpaidSnapshot = {
          docs: allInvoicesSnapshot.docs.filter(d => {
            const s = (d.data().status || '').toLowerCase();
            return s === 'pending' || s === 'overdue' || s === 'sent';
          })
        };
      } catch (fallbackErr) {
        console.error(`Fallback invoice query failed for user ${userId}:`, fallbackErr);
        unpaidSnapshot = { docs: [] };
      }
    }

    const paidLastWeek = paidLastWeekSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const overdueInvoices = [];
    const dueThisWeek = [];

    for (const doc of unpaidSnapshot.docs) {
      const data = doc.data();
      const invoiceId = doc.id;
      const status = (data.status || '').toLowerCase();

      if (status === 'draft' || status === 'estimate' || status === 'paid') continue;

      const dueDateObj = parseDate(data.dueDate);
      const formattedDueDate = dueDateObj ? toYYYYMMDD(dueDateObj) : (typeof data.dueDate === 'string' ? data.dueDate : '');

      let daysOverdue = 0;
      if (dueDateObj && dueDateObj < startOfToday) {
        const diffTime = startOfToday.getTime() - dueDateObj.getTime();
        daysOverdue = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
      }

      const isOverdue = status === 'overdue' || (dueDateObj && dueDateObj < startOfToday);
      const isDueUpcoming = !isOverdue && dueDateObj && dueDateObj >= startOfToday && dueDateObj <= oneWeekFromNow;

      const invoiceItem = {
        ...data,
        id: invoiceId,
        dueDate: formattedDueDate,
        daysOverdue,
        clientName: data.client?.name || data.clientName || ''
      };

      if (isOverdue) {
        overdueInvoices.push(invoiceItem);
      } else if (isDueUpcoming) {
        dueThisWeek.push(invoiceItem);
      }
    }

    overdueInvoices.sort((a, b) => (b.daysOverdue || 0) - (a.daysOverdue || 0));
    dueThisWeek.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));

    const totalPaid = paidLastWeek.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0);
    const totalDue = dueThisWeek.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0);
    const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0);

    const hasActivity = paidLastWeek.length > 0 || dueThisWeek.length > 0 || overdueInvoices.length > 0;

    classifiedCandidates.push({
      userDoc,
      user,
      userId,
      isSubscribed,
      paidLastWeek,
      dueThisWeek,
      overdueInvoices,
      totalPaid,
      totalDue,
      totalOverdue,
      hasActivity
    });
  }

  const activeCandidates = classifiedCandidates.filter(c => c.hasActivity);
  const zeroActivityCandidates = classifiedCandidates.filter(c => !c.hasActivity);

  console.log(`[WeeklyReport] Classified: ${activeCandidates.length} with activity, ${zeroActivityCandidates.length} with zero activity.`);

  // Day-based dispatch queue selection
  let sendQueue = [];

  if (isMonday) {
    // Mondays: send to active users only. Zero activity accounts are deferred to Tuesday.
    sendQueue = activeCandidates;
    console.log(`[WeeklyReport Monday] Enqueued ${sendQueue.length} active candidates. Deferring ${zeroActivityCandidates.length} zero-activity accounts until Tuesday.`);
  } else if (isTuesday) {
    // Tuesdays: send overflow active users first, followed by zero-activity accounts.
    sendQueue = [...activeCandidates, ...zeroActivityCandidates];
    console.log(`[WeeklyReport Tuesday] Enqueued ${activeCandidates.length} active overflow candidates and ${zeroActivityCandidates.length} zero-activity candidates.`);
  } else {
    // Wednesdays or manual catchup: send any remaining unsent accounts
    sendQueue = [...activeCandidates, ...zeroActivityCandidates];
    console.log(`[WeeklyReport Catchup (${weekday})] Enqueued ${activeCandidates.length} active and ${zeroActivityCandidates.length} zero-activity candidates.`);
  }

  let sentCount = 0;
  let failedCount = 0;

  for (const candidate of sendQueue) {
    if (sentCount >= DAILY_BATCH_LIMIT) {
      console.log(`[WeeklyReport] Reached daily batch limit of ${DAILY_BATCH_LIMIT} emails. Stopping execution to protect Resend daily quota. Remaining ${sendQueue.length - sentCount} users will be sent on the next scheduled run.`);
      break;
    }

    const { emailSubject, emailHtml, unsubscribeUrl } = buildWeeklyReportEmail(candidate);

    try {
      await resend.emails.send({
        from: "ScanGo Invoice <support@scangoinvoice.com>",
        to: candidate.user.email,
        subject: emailSubject,
        html: emailHtml,
        headers: {
          'List-Unsubscribe': `<${unsubscribeUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        }
      });

      // Update Firestore timestamp to mark report sent for this weekly cycle
      await candidate.userDoc.ref.update({
        lastWeeklyReportSentAt: admin.firestore.FieldValue.serverTimestamp(),
        lastWeeklyReportStatus: candidate.hasActivity ? 'activity' : 'all_caught_up'
      });

      sentCount++;
      console.log(`[WeeklyReport] Delivered (${candidate.hasActivity ? 'active' : 'all_caught_up'}) to ${candidate.user.email} [${sentCount}/${DAILY_BATCH_LIMIT}]`);

      // Throttle between emails to prevent burst rate limits
      await sleep(THROTTLE_MS);
    } catch (error) {
      failedCount++;
      console.error(`[WeeklyReport] Failed delivering email to ${candidate.user.email}:`, error);
    }
  }

  console.log(`[WeeklyReport Run Complete] Sent: ${sentCount} | Failed: ${failedCount} | Daily Limit: ${DAILY_BATCH_LIMIT} | Deferred: ${Math.max(0, sendQueue.length - sentCount)}`);
});

exports.buildWeeklyReportEmail = buildWeeklyReportEmail;
