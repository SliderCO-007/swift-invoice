import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_BATCH_LIMIT = 100;
const DEFAULT_VIDEO_ID = 'uWUYYAaZ8AE';
const DEFAULT_VIDEO_URL = `https://youtu.be/${DEFAULT_VIDEO_ID}`;
const DEFAULT_THUMBNAIL_URL = `https://img.youtube.com/vi/${DEFAULT_VIDEO_ID}/hqdefault.jpg`;

// 1. Dynamic environment variables loader (no hardcoded project-specific .env filenames)
function parseEnvFile(fullPath) {
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return;
  const content = fs.readFileSync(fullPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const firstEq = trimmed.indexOf('=');
      const key = trimmed.substring(0, firstEq).trim();
      let val = trimmed.substring(firstEq + 1).trim();
      val = val.replace(/^["']|["']$/g, '');
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function loadEnvFiles() {
  const dirsToScan = [process.cwd(), path.resolve(process.cwd(), 'functions')];
  for (const dir of dirsToScan) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir);
    // Prioritize .env.local first, then other .env* files (excluding examples/templates)
    const envFiles = entries
      .filter(name => name.startsWith('.env') && !name.endsWith('.example') && !name.endsWith('.template'))
      .sort((a, b) => (a === '.env.local' ? -1 : b === '.env.local' ? 1 : a.localeCompare(b)));

    for (const file of envFiles) {
      parseEnvFile(path.join(dir, file));
    }
  }
}

function resolveProjectId() {
  if (process.env.VITE_FIREBASE_PROJECT_ID) return process.env.VITE_FIREBASE_PROJECT_ID;
  if (process.env.GCP_PROJECT) return process.env.GCP_PROJECT;
  if (process.env.GCLOUD_PROJECT) return process.env.GCLOUD_PROJECT;
  try {
    const rcPath = path.resolve(process.cwd(), '.firebaserc');
    if (fs.existsSync(rcPath)) {
      const rc = JSON.parse(fs.readFileSync(rcPath, 'utf8'));
      if (rc?.projects?.default) return rc.projects.default;
    }
  } catch (e) {
    // Ignore parse error
  }
  return null;
}

loadEnvFiles();

// Helper to get access token from gcloud CLI
function getGcloudAccessToken() {
  if (process.env.GOOGLE_ACCESS_TOKEN) return process.env.GOOGLE_ACCESS_TOKEN;
  try {
    const out = execSync('gcloud auth print-access-token', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    return out ? out.trim() : null;
  } catch (err) {
    try {
      const out = execSync('powershell -NoProfile -Command "gcloud auth print-access-token"', {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore']
      });
      return out ? out.trim() : null;
    } catch {
      return null;
    }
  }
}

// 2. Parse command-line flags
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`================================================================================`);
  console.log(`🎬 SCANGO INVOICE - GETTING STARTED VIDEO ANNOUNCEMENT EMAIL CLI`);
  console.log(`================================================================================`);
  console.log(`\nDescription:`);
  console.log(`  Sends a branded dark-theme ScanGo Invoice announcement email introducing the`);
  console.log(`  new Getting Started video walkthrough (${DEFAULT_VIDEO_URL}) with a clickable`);
  console.log(`  YouTube thumbnail and CTA button. Defaults to a batch limit of ${DEFAULT_BATCH_LIMIT} owners`);
  console.log(`  per run (newest first) and records gettingStartedVideoEmailSentAt in Firestore`);
  console.log(`  so repeat runs automatically pick up the next unsent batch.`);
  console.log(`\nUsage:`);
  console.log(`  node scripts/send-getting-started-video-announcement.js [OPTIONS]`);
  console.log(`\nOptions:`);
  console.log(`  --dry-run                Preview matched users and email copy without sending.`);
  console.log(`  --preview-message        Print the plain-text email preview and exit (no DB needed).`);
  console.log(`  --send                   Send immediately without interactive exclude/confirm prompts.`);
  console.log(`  --to=<email>             Target a single recipient directly (test mode; does not mark sent).`);
  console.log(`  --name=<name>            Override recipient first name for --to test mode.`);
  console.log(`  --limit=<n>              Max recipients per batch (default: ${DEFAULT_BATCH_LIMIT}; use 0 for unlimited).`);
  console.log(`  --days-min=<n>           Optional minimum days since registration.`);
  console.log(`  --days-max=<n>           Optional maximum days since registration.`);
  console.log(`  --from=<sender>          Sender address (default: ScanGo Invoice <support@scangoinvoice.com>).`);
  console.log(`  --reply-to=<email>       Reply-To address (default: support@scangoinvoice.com).`);
  console.log(`  --subject=<text>         Custom subject line override.`);
  console.log(`  --video-url=<url>        YouTube video URL override (default: ${DEFAULT_VIDEO_URL}).`);
  console.log(`  --thumbnail-url=<url>    YouTube thumbnail image URL override.`);
  console.log(`  --force                  Send email even if user already received this announcement.`);
  console.log(`  --include-members        Include secondary team members (default: owners only).`);
  console.log(`  -h, --help               Show this help message and exit.`);
  console.log(`\nExamples:`);
  console.log(`  1) Preview email copy immediately (no Firestore/API calls):`);
  console.log(`     node scripts/send-getting-started-video-announcement.js --preview-message --name=Alex\n`);
  console.log(`  2) Preview up to 100 eligible owners (Dry-Run):`);
  console.log(`     node scripts/send-getting-started-video-announcement.js --dry-run\n`);
  console.log(`  3) Send a live test email to yourself:`);
  console.log(`     node scripts/send-getting-started-video-announcement.js --to=curtis@scangoinvoice.com --name=Curtis\n`);
  console.log(`  4) Pilot batch to 10 eligible owners:`);
  console.log(`     node scripts/send-getting-started-video-announcement.js --limit=10\n`);
  console.log(`  5) Interactive broadcast to the next 100 unsent owners (default limit):`);
  console.log(`     node scripts/send-getting-started-video-announcement.js\n`);
  console.log(`================================================================================`);
  process.exit(0);
}

const isDryRun = args.includes('--dry-run');
const isPreviewMessageOnly = args.includes('--preview-message');
const isDirectSend = args.includes('--send');
const isForce = args.includes('--force');
const includeMembers = args.includes('--include-members');

function getArgValue(prefix, defaultValue) {
  const eqArg = args.find(a => a.startsWith(`${prefix}=`));
  if (eqArg) return eqArg.slice(prefix.length + 1);
  const idx = args.indexOf(prefix);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  return defaultValue;
}

const daysMinArg = getArgValue('--days-min', null);
const daysMaxArg = getArgValue('--days-max', null);
const limitArg = getArgValue('--limit', String(DEFAULT_BATCH_LIMIT));
const daysMin = daysMinArg !== null ? parseInt(daysMinArg, 10) : null;
const daysMax = daysMaxArg !== null ? parseInt(daysMaxArg, 10) : null;
const parsedLimit = parseInt(limitArg, 10);
const batchLimit = !isNaN(parsedLimit) && parsedLimit > 0 ? parsedLimit : null;

const senderEmail = getArgValue('--from', 'ScanGo Invoice <support@scangoinvoice.com>');
const replyToEmail = getArgValue('--reply-to', 'support@scangoinvoice.com');
const targetOverride = getArgValue('--to', null);
const nameOverride = getArgValue('--name', null);
const videoUrl = getArgValue('--video-url', DEFAULT_VIDEO_URL);
const thumbnailUrl = getArgValue('--thumbnail-url', DEFAULT_THUMBNAIL_URL);
const subject = getArgValue(
  '--subject',
  'New: Watch our Getting Started video walkthrough 🎬'
);

const projectId = resolveProjectId();

/**
 * Robust First Name Resolver
 * Extracts a clean, capitalized first name from user profile name or email prefix.
 */
function resolveFirstName(name, email) {
  const genericPlaceholders = [
    'valued user',
    'valued',
    'new user',
    'target user',
    'recipient',
    'user',
    'customer',
    'member',
    'owner',
    'admin',
    'test',
    'there'
  ];

  if (name && typeof name === 'string') {
    const clean = name.trim();
    if (!clean.includes('@')) {
      const firstToken = clean.split(/\s+/)[0].replace(/^[^a-zA-Z]+/, '');
      if (firstToken && !genericPlaceholders.includes(firstToken.toLowerCase())) {
        return firstToken.charAt(0).toUpperCase() + firstToken.slice(1).toLowerCase();
      }
    } else {
      email = clean;
    }
  }

  if (email && typeof email === 'string' && email.includes('@')) {
    const localPart = email.split('@')[0];
    const firstSegment = localPart.split(/[._+-]/)[0].replace(/^[^a-zA-Z]+/, '');
    if (
      firstSegment &&
      firstSegment.length >= 2 &&
      !genericPlaceholders.includes(firstSegment.toLowerCase()) &&
      !/^\d+$/.test(firstSegment)
    ) {
      return firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1).toLowerCase();
    }
  }

  return 'there';
}

function getPlainTextBody(name, email) {
  const firstName = resolveFirstName(name, email);
  return `Hi ${firstName},

We just published a brand-new "Getting Started with ScanGo Invoice" video walkthrough on YouTube!

Whether you're brand new to ScanGo Invoice or haven't finished dialing in your account yet, this walkthrough shows you how to get set up cleanly from the start.

What you'll see in the video:
- Business Profile & Logo Setup: How to enter your business details and upload your logo so every invoice represents your brand cleanly.
- Step-by-Step Workspace Setup: A quick tour of the essentials so your account is configured and ready to go.
- Smooth Start: Get your profile ready in one sitting so creating and sending invoices feels effortless.

Watch the Getting Started Video:
${videoUrl}

Ready to update your profile or create an invoice?
Open Your Dashboard: https://scangoinvoice.com/dashboard

Have questions or want a hand getting set up? Just reply directly to this email — we're always happy to help.

— The ScanGo Invoice Team
https://scangoinvoice.com

Account Settings: https://scangoinvoice.com/settings | User Guide: https://scangoinvoice.com/guide
`;
}

function getHtmlBody(name, email) {
  const firstName = resolveFirstName(name, email);
  const dashboardUrl = 'https://scangoinvoice.com/dashboard';
  const settingsUrl = 'https://scangoinvoice.com/settings';
  const guideUrl = 'https://scangoinvoice.com/guide';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b1320; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <!-- Hidden Preheader Text -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #0b1320;">
    See how to set up your business profile, add your logo, and get started with ScanGo Invoice.
  </div>

  <div style="max-width: 600px; margin: 32px auto; background-color: #111d2f; border-radius: 14px; border: 1px solid #1e293b; overflow: hidden; box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);">

    <!-- Top Brand Header -->
    <div style="padding: 24px 32px; border-bottom: 1px solid #1e293b;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="vertical-align: middle; width: 46px; padding-right: 12px;">
            <a href="https://scangoinvoice.com" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              <img src="https://scangoinvoice.com/Logo.png" alt="ScanGo Invoice" width="38" height="38" style="display: block; width: 38px; height: 38px; border: 0;" />
            </a>
          </td>
          <td style="vertical-align: middle;">
            <a href="https://scangoinvoice.com" target="_blank" rel="noopener noreferrer" style="text-decoration: none; font-size: 20px; font-weight: 700; letter-spacing: -0.3px;">
              <span style="color: #ffffff;">Scan</span><span style="color: #38bdf8;">Go</span> <span style="color: #cbd5e1; font-weight: 500;">Invoice</span>
            </a>
            <p style="color: #94a3b8; font-size: 12.5px; margin: 3px 0 0 0;">Quick Start Resource</p>
          </td>
          <td align="right" style="vertical-align: middle;">
            <span style="display: inline-block; background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap;">NEW VIDEO</span>
          </td>
        </tr>
      </table>
    </div>

    <!-- Body Content -->
    <div style="padding: 36px 32px; color: #ffffff;">
      <h1 style="color: #f8fafc; font-size: 22px; font-weight: 700; line-height: 1.3; margin: 0 0 16px 0;">
        Get Set Up Faster with Our New Getting Started Video 🎬
      </h1>

      <p style="font-size: 15.5px; line-height: 1.65; color: #e2e8f0; margin: 0 0 14px 0;">
        Hi ${firstName},
      </p>

      <p style="font-size: 15px; line-height: 1.65; color: #cbd5e1; margin: 0 0 24px 0;">
        We just released a brand-new <strong>Getting Started with ScanGo Invoice</strong> walkthrough on YouTube. Whether you recently signed up or want to finish dialing in your account settings, this video walks you step-by-step through setting up your business profile, adding your company logo, and getting your workspace ready to go.
      </p>

      <!-- Clickable YouTube Thumbnail Card -->
      <div style="background-color: #0d1726; border-radius: 12px; border: 1px solid #334155; overflow: hidden; margin: 0 0 28px 0;">
        <a href="${videoUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none;">
          <img
            src="${thumbnailUrl}"
            alt="Watch the Getting Started with ScanGo Invoice Video on YouTube"
            width="536"
            style="display: block; width: 100%; max-width: 536px; height: auto; border: 0;"
          />
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #162235; border-top: 1px solid #334155;">
            <tr>
              <td style="padding: 14px 18px; vertical-align: middle;">
                <p style="margin: 0; color: #f8fafc; font-size: 14.5px; font-weight: 600;">
                  ▶ Getting Started with ScanGo Invoice
                </p>
                <p style="margin: 3px 0 0 0; color: #94a3b8; font-size: 12.5px;">
                  Click to watch on YouTube &rarr;
                </p>
              </td>
              <td align="right" style="padding: 14px 18px; vertical-align: middle;">
                <span style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; font-size: 12.5px; font-weight: 700; padding: 7px 14px; border-radius: 6px; white-space: nowrap;">
                  Watch Now
                </span>
              </td>
            </tr>
          </table>
        </a>
      </div>

      <!-- Highlights Card -->
      <div style="background-color: #1e293b; border-radius: 10px; padding: 22px; margin: 0 0 28px 0; border: 1px solid rgba(255, 255, 255, 0.06);">
        <h2 style="color: #60a5fa; font-size: 14px; margin: 0 0 14px 0; text-transform: uppercase; letter-spacing: 0.6px;">
          Inside the Walkthrough
        </h2>

        <div style="margin-bottom: 14px;">
          <p style="color: #f8fafc; font-size: 14.5px; font-weight: 600; margin: 0 0 3px 0;">🏢 Business Profile &amp; Branding</p>
          <p style="color: #94a3b8; font-size: 13.5px; margin: 0; line-height: 1.55;">
            Enter your business name, contact details, and upload your company logo so every invoice reflects your brand cleanly.
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <p style="color: #f8fafc; font-size: 14.5px; font-weight: 600; margin: 0 0 3px 0;">⚡ Clean, Step-by-Step Setup</p>
          <p style="color: #94a3b8; font-size: 13.5px; margin: 0; line-height: 1.55;">
            Follow along directly in your account to configure your essentials without hunting through menus.
          </p>
        </div>

        <div>
          <p style="color: #f8fafc; font-size: 14.5px; font-weight: 600; margin: 0 0 3px 0;">✅ Ready to Invoice with Confidence</p>
          <p style="color: #94a3b8; font-size: 13.5px; margin: 0; line-height: 1.55;">
            Get your foundation set up once so every future client invoice is fast, polished, and consistent.
          </p>
        </div>
      </div>

      <!-- Primary CTA Button -->
      <div style="text-align: center; margin: 28px 0 18px 0;">
        <a href="${videoUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15.5px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
          ▶ Watch Getting Started Video
        </a>
      </div>

      <p style="text-align: center; font-size: 14px; color: #94a3b8; margin: 0;">
        Or <a href="${dashboardUrl}" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline;">open your ScanGo Dashboard &rarr;</a>
      </p>
    </div>

    <!-- Footer -->
    <div style="padding: 24px 32px; background-color: #0d1726; border-top: 1px solid #1e293b; text-align: center;">
      <p style="font-size: 13.5px; color: #94a3b8; line-height: 1.6; margin: 0 0 12px 0;">
        Have questions or want a hand getting set up? Simply reply to this email.<br>
        — The ScanGo Invoice Team
      </p>

      <p style="font-size: 12px; color: #64748b; line-height: 1.6; margin: 0;">
        You received this email because you are a registered user of ScanGo Invoice.<br>
        <a href="${settingsUrl}" style="color: #94a3b8; text-decoration: underline;">Account Settings</a> &bull;
        <a href="${guideUrl}" style="color: #94a3b8; text-decoration: underline;">User Guide</a>
      </p>
    </div>

  </div>
</body>
</html>`;
}

if (isPreviewMessageOnly) {
  const sampleName = nameOverride || 'Alex';
  const sampleEmail = targetOverride || 'alex@example.com';
  console.log(`================================================================================`);
  console.log(`🎬 GETTING STARTED VIDEO EMAIL PREVIEW (Sample: ${sampleName} <${sampleEmail}>)`);
  console.log(`================================================================================`);
  console.log(`From:          ${senderEmail}`);
  console.log(`Reply-To:      ${replyToEmail}`);
  console.log(`Subject:       ${subject}`);
  console.log(`Video URL:     ${videoUrl}`);
  console.log(`Thumbnail URL: ${thumbnailUrl}`);
  console.log(`Batch Limit:   ${batchLimit ?? 'Unlimited'}`);
  console.log(`--------------------------------------------------------------------------------`);
  console.log(getPlainTextBody(sampleName, sampleEmail));
  console.log(`================================================================================`);
  process.exit(0);
}

// 3. Load Resend module dynamically
let ResendClass;
try {
  const resendMod = await import('../functions/node_modules/resend/dist/index.js');
  ResendClass = resendMod.Resend;
} catch (err) {
  try {
    const resendMod = await import('resend');
    ResendClass = resendMod.Resend;
  } catch (e) {
    console.error('❌ Could not import "resend" package. Make sure dependencies are installed in functions/.');
    process.exit(1);
  }
}

// 4. Load Firebase Admin / Firestore dynamically
let admin;
try {
  const adminMod = await import('../functions/node_modules/firebase-admin/lib/index.js');
  admin = adminMod.default || adminMod;
} catch (e) {
  try {
    const adminMod = await import('firebase-admin');
    admin = adminMod.default || adminMod;
  } catch (err) {
    // Admin optional if standalone Firestore works
  }
}

let FirestoreClass;
try {
  const firestoreMod = await import('../functions/node_modules/@google-cloud/firestore/build/src/index.js');
  FirestoreClass = firestoreMod.Firestore;
} catch (e) {
  try {
    const firestoreMod = await import('@google-cloud/firestore');
    FirestoreClass = firestoreMod.Firestore;
  } catch (err) {
    // Fallback
  }
}

const resendApiKey = process.env.RESEND_API_KEY;
if (!resendApiKey) {
  console.error('❌ RESEND_API_KEY not found in environment variables.');
  process.exit(1);
}

if (!projectId) {
  console.error('❌ Firebase Project ID not found in environment or .firebaserc.');
  process.exit(1);
}

const resend = new ResendClass(resendApiKey);

// 5. Initialize Firebase / Firestore
const token = getGcloudAccessToken();
let db;

// Priority 1: Standalone Firestore with OAuth token from gcloud (reliable for local CLI runs)
if (FirestoreClass && token) {
  try {
    db = new FirestoreClass({
      projectId,
      authClient: {
        getRequestHeaders: async () => ({ Authorization: `Bearer ${token}` })
      }
    });
  } catch (e) {
    console.warn('⚠️ Standalone Firestore init with token failed, trying fallback:', e.message);
  }
}

// Priority 2: Firebase Admin (with gcloud token or default credentials)
if (!db && admin) {
  try {
    if (!admin.apps.length) {
      if (token) {
        admin.initializeApp({
          projectId,
          credential: {
            getAccessToken: async () => ({
              access_token: token,
              expires_in: 3600
            })
          }
        });
      } else {
        admin.initializeApp({ projectId });
      }
    }
    db = admin.firestore();
  } catch (e) {
    // Fallback to standalone Firestore default credentials
  }
}

// Priority 3: Standalone Firestore default credentials
if (!db && FirestoreClass) {
  try {
    db = new FirestoreClass({ projectId });
  } catch (e) {
    console.error('❌ Failed to initialize Firestore client:', e.message);
    process.exit(1);
  }
}

if (!db) {
  console.error('❌ Could not initialize Firestore database client. Run `gcloud auth login` or set GOOGLE_APPLICATION_CREDENTIALS.');
  process.exit(1);
}

function promptUser(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise(resolve =>
    rl.question(query, ans => {
      rl.close();
      resolve(ans.trim());
    })
  );
}

async function main() {
  const filterDescription =
    daysMin !== null || daysMax !== null
      ? `${daysMin ?? 0} to ${daysMax ?? '∞'} days since registration`
      : includeMembers
        ? 'All registered users (not previously sent)'
        : 'All registered account owners (newest first, not previously sent)';

  console.log(`================================================================================`);
  console.log(`🎬 SCANGO INVOICE - GETTING STARTED VIDEO ANNOUNCEMENT DISPATCHER`);
  console.log(`================================================================================`);
  console.log(`📌 Project ID:         ${projectId}`);
  console.log(`🎯 Target Filter:      ${filterDescription}`);
  console.log(`📦 Batch Limit:        ${batchLimit ? `Up to ${batchLimit} user(s)` : 'Unlimited'}`);
  console.log(`✉️  Sender Address:     ${senderEmail}`);
  console.log(`📧 Subject:            ${subject}`);
  console.log(`🎥 Video URL:          ${videoUrl}`);
  console.log(`⚡ Mode:               ${isDryRun ? 'DRY-RUN (No emails will be sent)' : 'LIVE SEND'}`);
  if (isForce) {
    console.log(`⚠️  Force Resend:       YES (Bypasses gettingStartedVideoEmailSentAt)`);
  }
  console.log(`================================================================================\n`);

  if (targetOverride) {
    console.log(`🎯 Targeting single recipient (test mode): ${targetOverride}`);
    let resolvedName = nameOverride || '';
    let resolvedUid = 'manual';

    try {
      const snap = await db.collection('users').where('email', '==', targetOverride).limit(1).get();
      if (!snap.empty) {
        resolvedUid = snap.docs[0].id;
        if (!resolvedName) resolvedName = snap.docs[0].data().name || '';
      }
    } catch (e) {
      // Ignore lookup error in test mode
    }

    const candidate = {
      id: resolvedUid,
      email: targetOverride.trim(),
      name: resolvedName,
      daysAgo: 'N/A',
      invoiceCount: 'N/A',
      plan: 'N/A'
    };
    await processCandidates([candidate], { totalEligible: 1 });
    return;
  }

  // Optional: query Firebase Auth for fallback displayName / creationTime
  const authUsersMap = new Map();
  if (admin && admin.apps.length && admin.auth) {
    try {
      let nextPageToken;
      do {
        const listResult = await admin.auth().listUsers(1000, nextPageToken);
        listResult.users.forEach(u => authUsersMap.set(u.uid, u));
        nextPageToken = listResult.pageToken;
      } while (nextPageToken);
    } catch (e) {
      // Continue with Firestore records if Auth listing is unavailable
    }
  }

  console.log(`Scanning users from Firestore...`);
  const usersSnap = await db.collection('users').get();
  console.log(`Total user records scanned: ${usersSnap.size}`);

  const now = Date.now();
  const minMillis = daysMin !== null ? daysMin * 24 * 60 * 60 * 1000 : null;
  const maxMillis = daysMax !== null ? daysMax * 24 * 60 * 60 * 1000 : null;

  const candidates = [];

  for (const docSnap of usersSnap.docs) {
    const data = docSnap.data();
    const uid = docSnap.id;

    if (!includeMembers && data.role === 'member') continue; // Account owners only by default
    if (!isForce && data.gettingStartedVideoEmailSentAt) continue; // Already received this announcement
    if (!data.email || !data.email.includes('@')) continue;

    const authUser = authUsersMap.get(uid);

    // Calculate registration age if available
    let createdTime = 0;
    if (data.createdAt && typeof data.createdAt.toDate === 'function') {
      createdTime = data.createdAt.toDate().getTime();
    } else if (data.createdAt && data.createdAt._seconds) {
      createdTime = data.createdAt._seconds * 1000;
    } else if (data.createdAt) {
      createdTime = new Date(data.createdAt).getTime();
    } else if (authUser && authUser.metadata && authUser.metadata.creationTime) {
      createdTime = new Date(authUser.metadata.creationTime).getTime();
    }

    if (minMillis !== null || maxMillis !== null) {
      if (!createdTime || isNaN(createdTime)) continue;
      const ageMillis = now - createdTime;
      if (minMillis !== null && ageMillis < minMillis) continue;
      if (maxMillis !== null && ageMillis > maxMillis) continue;
    }

    const daysAgo =
      createdTime && !isNaN(createdTime)
        ? Math.floor((now - createdTime) / (24 * 60 * 60 * 1000))
        : 'N/A';

    candidates.push({
      id: uid,
      email: data.email.trim(),
      name: data.name || (authUser ? authUser.displayName : '') || '',
      daysAgo,
      createdTime: createdTime || 0,
      invoiceCount: data.invoiceCount || 0,
      plan: data.planTier || data.subscriptionStatus || 'free'
    });
  }

  // Sort most recently registered owners first for predictable batching
  candidates.sort((a, b) => b.createdTime - a.createdTime);

  const totalEligible = candidates.length;
  const batchedCandidates =
    batchLimit && batchLimit > 0 ? candidates.slice(0, batchLimit) : candidates;

  if (batchLimit && totalEligible > batchedCandidates.length) {
    const remaining = totalEligible - batchedCandidates.length;
    console.log(
      `📦 Batch limit active: selected ${batchedCandidates.length} of ${totalEligible} total eligible user(s) (${remaining} remaining for future runs).`
    );
  }

  await processCandidates(batchedCandidates, { totalEligible });
}

async function processCandidates(candidates, { totalEligible }) {
  if (candidates.length === 0) {
    console.log(`\n✅ No eligible users found matching criteria.`);
    return;
  }

  console.log(`\nSelected ${candidates.length} recipient(s) (out of ${totalEligible} eligible):\n`);
  candidates.forEach((user, idx) => {
    const greetingName = resolveFirstName(user.name, user.email);
    const displayName = user.name ? `${user.name} (Greeting: "Hi ${greetingName}")` : `(Greeting: "Hi ${greetingName}")`;
    console.log(`  [${idx + 1}] ${displayName} <${user.email}>`);
    console.log(`      Registered: ${user.daysAgo} days ago | Invoices: ${user.invoiceCount} | Plan: ${user.plan} | UID: ${user.id}`);
  });

  console.log(`\n--------------------------------------------------------------------------------`);
  console.log(`EMAIL PREVIEW FOR FIRST RECIPIENT (${candidates[0].email}):`);
  console.log(`Subject: ${subject}`);
  console.log(`--------------------------------------------------------------------------------`);
  console.log(getPlainTextBody(candidates[0].name, candidates[0].email));
  console.log(`--------------------------------------------------------------------------------`);

  if (isDryRun) {
    console.log(`\nℹ️  DRY-RUN complete. ${candidates.length} candidate(s) ready. No emails were sent.`);
    console.log(`To run interactively and send emails, execute without --dry-run.`);
    return;
  }

  if (!isDirectSend && candidates.length > 1) {
    const excludeInput = await promptUser(
      `\nEnter numbers to EXCLUDE (comma-separated, e.g. "2, 4"), or press Enter to include ALL: `
    );
    const excludeIndices = excludeInput
      ? excludeInput
          .split(',')
          .map(s => parseInt(s.trim(), 10))
          .filter(n => !isNaN(n))
      : [];

    const selectedCandidates = candidates.filter((_, idx) => !excludeIndices.includes(idx + 1));
    if (selectedCandidates.length === 0) {
      console.log(`\n🚫 All candidates were excluded. Exiting.`);
      return;
    }

    const confirm = await promptUser(
      `\nConfirm sending Getting Started Video announcement to ${selectedCandidates.length} user(s)? (y/N): `
    );
    if (confirm.toLowerCase() !== 'y') {
      console.log(`\nCancelled.`);
      return;
    }

    await dispatchEmails(selectedCandidates);
  } else if (!isDirectSend && candidates.length === 1) {
    const confirm = await promptUser(
      `\nConfirm sending Getting Started Video announcement to ${candidates[0].email}? (y/N): `
    );
    if (confirm.toLowerCase() !== 'y') {
      console.log(`\nCancelled.`);
      return;
    }
    await dispatchEmails(candidates);
  } else {
    await dispatchEmails(candidates);
  }
}

async function dispatchEmails(targetList) {
  console.log(`\n🚀 Starting email dispatch to ${targetList.length} recipient(s)...\n`);
  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < targetList.length; i++) {
    const user = targetList[i];
    try {
      const greetingName = resolveFirstName(user.name, user.email);
      const textBody = getPlainTextBody(user.name, user.email);
      const htmlBody = getHtmlBody(user.name, user.email);

      const { data, error } = await resend.emails.send({
        from: senderEmail,
        to: user.email,
        subject: subject,
        text: textBody,
        html: htmlBody,
        reply_to: replyToEmail
      });

      if (error) {
        failCount++;
        console.error(`[${i + 1}/${targetList.length}] ❌ Failed to send to ${user.email}:`, error);
        continue;
      }

      console.log(`[${i + 1}/${targetList.length}] ✅ Sent to ${user.email} (Greeting: "Hi ${greetingName}") [ID: ${data.id}]`);
      successCount++;

      // Record delivery timestamp so future runs skip already-notified owners (skip in --to test mode)
      if (!targetOverride && user.id && user.id !== 'manual') {
        try {
          await db.collection('users').doc(user.id).set(
            { gettingStartedVideoEmailSentAt: new Date() },
            { merge: true }
          );
        } catch (dbErr) {
          console.warn(`⚠️  Could not update gettingStartedVideoEmailSentAt for ${user.id}:`, dbErr.message);
        }
      }

      // Gentle rate-limiting pause between sends
      if (i < targetList.length - 1) {
        await new Promise(r => setTimeout(r, 200));
      }
    } catch (err) {
      failCount++;
      console.error(`[${i + 1}/${targetList.length}] ❌ Exception sending to ${user.email}:`, err.message);
    }
  }

  console.log(`\n================================================================================`);
  console.log(`🏁 DISPATCH SUMMARY`);
  console.log(`================================================================================`);
  console.log(`Total Selected:    ${targetList.length}`);
  console.log(`Successfully Sent: ${successCount}`);
  console.log(`Failed:            ${failCount}`);
  console.log(`================================================================================\n`);
}

main().catch(err => {
  console.error(`❌ Fatal Error:`, err);
  process.exit(1);
});
