import type { ModuleId } from '../types/iam';

export type ExplainerId = 'intro' | ModuleId;

export interface ExplainerScene {
  id: string;
  title: string;
  badge: string;
  durationSec: number;
  headline: string;
  narration: string;
  keyPoints: string[];
  flowDiagram: { label: string; sub: string; highlight?: boolean }[];
  actionTip: string;
}

export interface ModuleExplainer {
  id: ExplainerId;
  moduleId?: ModuleId;
  title: string;
  shortTitle: string;
  durationLabel: string;
  audienceTag: string;
  summary: string;
  quickSteps: string[];
  scenes: ExplainerScene[];
}

export const MODULE_EXPLAINERS: ModuleExplainer[] = [
  {
    id: 'intro',
    title: 'Welcome to IdentityFabric — 60-Second Platform Tour',
    shortTitle: 'Start Here (Overview)',
    durationLabel: '1:00',
    audienceTag: 'Beginner-Friendly Intro',
    summary:
      'Think of this app as a flight simulator for a Tier-1 bank’s security team. You play the Head of Identity & Access Management (Okta) protecting Meridian Global Bank from cyberattacks and audit failures.',
    quickSteps: [
      'Explore the 7 left-sidebar modules — each simulates a real banking security capability.',
      'Click buttons safely! Everything runs in your browser (localStorage) — use "Reset Tenant" anytime to start over.',
      'Watch the Top Bar XP bar climb as you complete 8 real hands-on labs.',
      'Keep "Explain Mode: ON" to hover dotted blue terms for definitions + interview talking points.',
    ],
    scenes: [
      {
        id: 'intro-1',
        title: 'What Is This App?',
        badge: 'THE BIG PICTURE',
        durationSec: 12,
        headline: 'A safe flight simulator for banking cybersecurity (IAM)',
        narration:
          'Welcome to IdentityFabric. Imagine you work at a major bank called Meridian Global Bank. Your job is making sure only the right employees, contractors, and AI bots can access sensitive systems like Wire Transfers and Core Banking. This app lets you practice that job safely right in your browser.',
        keyPoints: [
          '100% safe sandbox — nothing hits real servers or uses real bank data.',
          'All your clicks save automatically in your browser’s localStorage.',
          'Use "Reset Tenant" in the top-right corner anytime to go back to day one.',
        ],
        flowDiagram: [
          { label: 'Employees & Bots', sub: 'Humans + AI Agents' },
          { label: 'Okta (IdentityFabric)', sub: 'The Security Gatekeeper', highlight: true },
          { label: 'Banking Apps', sub: 'Core, Wires, AWS, SAP' },
        ],
        actionTip: 'Every module on the left represents one layer of this security gatekeeper.',
      },
      {
        id: 'intro-2',
        title: 'How the 7 Modules Connect',
        badge: 'HOW IT WORKS',
        durationSec: 14,
        headline: 'Every click updates the whole bank in real time',
        narration:
          'When you fire a contractor in Module 2, the Executive Dashboard risk score in Module 1 improves, the SOX audit queue updates in Module 4, and an audit receipt is written to the System Log in Module 7. Everything is wired together like a real enterprise Okta tenant.',
        keyPoints: [
          'Module 1: Executive dashboard & fixing misconfigured rules.',
          'Modules 2–3: Hiring/firing users & checking logins (SAML/OIDC/Zero-Trust).',
          'Modules 4–6: Audits (SOX), stopping hackers mid-session, and AI agents.',
          'Module 7: Live audit log, 8 guided labs, A–Z glossary, and 15-question quiz.',
        ],
        flowDiagram: [
          { label: 'You Click an Action', sub: 'e.g., Remediate Drift' },
          { label: 'Global State Updates', sub: 'KRIs, Users & Sessions', highlight: true },
          { label: 'SysLog + Lab XP', sub: 'Audit Trail Recorded' },
        ],
        actionTip: 'Keep an eye on the "What Just Happened" bar at the top of each module!',
      },
      {
        id: 'intro-3',
        title: 'How to Learn Fast',
        badge: 'YOUR ROADMAP',
        durationSec: 12,
        headline: 'Follow the 3 learning aids built into the screen',
        narration:
          'To get the most out of IdentityFabric, use three helpers: First, click Watch Explainer on any module for a quick walkthrough. Second, hover dotted blue words with Explain Mode turned on to see plain definitions and senior interview answers. Third, follow the 8 Mastery Labs in Module 7 to earn XP.',
        keyPoints: [
          'Watch Explainer (Top Bar): plays a step-by-step guide for the page you are on.',
          'Explain Mode (ON): hover blue dotted IAM terms for risk & interview notes.',
          '8 Mastery Labs: real interactive missions that validate your clicks automatically.',
        ],
        flowDiagram: [
          { label: 'Watch Explainer', sub: 'Understand the Why' },
          { label: 'Try the Action', sub: 'Hands-On Practice', highlight: true },
          { label: 'Earn XP & Mastery', sub: 'Read SysLog Proof' },
        ],
        actionTip: 'Start on Module 1 by clicking "Remediate Drift" on the CRITICAL Wire Portal item.',
      },
    ],
  },
  {
    id: 'executive',
    moduleId: 'executive',
    title: 'Executive KRI Command & Configuration Drift',
    shortTitle: '1. Executive KRI Command',
    durationLabel: '1:10',
    audienceTag: 'Leadership & Risk View',
    summary:
      'Shows the bank’s overall security health in plain Red / Amber / Green scores — and highlights accidental security mistakes ("Config Drift") you can fix with one click.',
    quickSteps: [
      'Scan the 5 Red/Amber/Green KRI cards at the top — Red means the bank is outside its safe risk limit.',
      'Scroll to "IAM Configuration Drift Monitor" and read the Baseline vs. Detected Value.',
      'Click "Remediate Drift" on the CRITICAL Wire/Payment Portal item to unlock Lab 1 (+150 XP).',
      'Click "Remediate Drift" on SAP Finance to fix the SAML mismatch and unlock Lab 2 (+150 XP).',
    ],
    scenes: [
      {
        id: 'exec-1',
        title: 'Reading the 5 KRI Cards',
        badge: 'BOARD DASHBOARD',
        durationSec: 15,
        headline: 'KRIs tell executives if the bank is safe or exposed',
        narration:
          'A Key Risk Indicator, or KRI, is a security health meter. Red means danger, Amber means warning, and Green means healthy. Right now, Meridian Bank starts in the Red because too few users have phishing-resistant MFA, two fired contractors are still active, and a payment app has a weak login rule.',
        keyPoints: [
          'Phishing-Resistant MFA: percentage of staff using hardware keys or FastPass (target ≥85%).',
          'Leaver SLA: how fast fired people lose access (banks require under 24 hours).',
          'Orphaned Accounts: ex-workers who still have active logins (target is 0).',
          'JIT Ratio: temporary admin access vs. permanent admin access.',
        ],
        flowDiagram: [
          { label: 'RED (Baseline)', sub: 'Control Gap / Audit Risk' },
          { label: 'Remediate in App', sub: 'Fix Drift & Orphans', highlight: true },
          { label: 'GREEN (Target)', sub: 'Board-Ready Posture' },
        ],
        actionTip: 'Watch the cards and trend chart update immediately after you fix issues.',
      },
      {
        id: 'exec-2',
        title: 'What Is Configuration Drift?',
        badge: 'DRIFT MONITOR',
        durationSec: 15,
        headline: 'Small manual mistakes quietly weaken security',
        narration:
          'Imagine someone temporarily turned off MFA on the Wire Transfer portal during a weekend outage and forgot to turn it back on. That gap between what the bank policy requires and what is actually configured is called Configuration Drift. Clicking Remediate Drift restores the safe baseline immediately.',
        keyPoints: [
          'Drift #1 (CRITICAL): Wire/Payment Portal allows Password-Only login — huge phishing risk.',
          'Drift #2 (HIGH): Session timeout is 30 min instead of the 15-min banking limit.',
          'Drift #3 (HIGH): SAP Finance points to an old SAML URL, breaking logins.',
        ],
        flowDiagram: [
          { label: 'Manual Override', sub: 'Password-Only Left ON' },
          { label: 'Drift Monitor Alerts', sub: 'Compares vs. Baseline', highlight: true },
          { label: '1-Click Remediate', sub: 'Restores FIDO2 + Logs' },
        ],
        actionTip: 'Try clicking "Remediate Drift" on all 3 items right now to turn the monitor green!',
      },
      {
        id: 'exec-3',
        title: 'Reading the Two Charts',
        badge: 'LIVE ANALYTICS',
        durationSec: 12,
        headline: 'Visual proof of security progress over time',
        narration:
          'The left chart plots your overall Identity Control Maturity against the Board Target of 90. Every fix you perform across the app bumps the Now data point upward. The right chart shows how many active users use strong FIDO2 keys versus weaker SMS codes.',
        keyPoints: [
          'Area chart: compares Meridian Bank’s score against the dashed green 90 target line.',
          'Bar chart: reveals weak MFA pockets (SMS/OTP or Push) that need upgrading.',
          'Executives use these exact visuals in quarterly Risk Committee meetings.',
        ],
        flowDiagram: [
          { label: 'Weak MFA (SMS)', sub: 'Vulnerable to Phishing' },
          { label: 'Board Target (90)', sub: 'Tracked Monthly', highlight: true },
          { label: 'FIDO2 / FastPass', sub: 'Phishing-Resistant' },
        ],
        actionTip: 'Next, jump to Module 2 to clean up the 2 orphaned contractor accounts.',
      },
    ],
  },
  {
    id: 'directory',
    moduleId: 'directory',
    title: 'Universal Directory, Workday JML & SCIM 2.0',
    shortTitle: '2. Directory & JML Lab',
    durationLabel: '1:15',
    audienceTag: 'Lifecycle Automation',
    summary:
      'Every employee and contractor lives here. Watch how HR events (Joiner, Mover, Leaver) automatically trigger Group Rules and send JSON instructions (SCIM 2.0) to banking apps.',
    quickSteps: [
      'Click "(a) Onboard Treasury Analyst" to watch a new hire get provisioned automatically.',
      'Click "(b) Move Dev → Wire Ops" to simulate a transfer and trigger a privilege creep warning.',
      'Click "Deprovision" on BOTH orphaned contractors (Vikram & Hannah) to unlock Lab 3 (+200 XP).',
      'Inspect the SCIM 2.0 JSON box at the bottom to see the exact POST, PATCH, and DELETE messages sent to apps.',
    ],
    scenes: [
      {
        id: 'dir-1',
        title: 'Workday Drives Everything (JML)',
        badge: 'HR AS A SOURCE',
        durationSec: 15,
        headline: 'Joiner, Mover, Leaver — automated from HR',
        narration:
          'At a big bank, IT does not manually create accounts with spreadsheets. Instead, Workday HR is the single source of truth. When HR hires someone (Joiner), transfers them (Mover), or fires them (Leaver), Okta reacts automatically within seconds.',
        keyPoints: [
          'Joiner: new hire automatically gets the apps their department needs.',
          'Mover: changing teams is risky — people often keep OLD permissions ("privilege creep").',
          'Leaver: fired staff must lose access within 24 hours to pass SOX audits.',
        ],
        flowDiagram: [
          { label: 'Workday / XaaS', sub: 'HR Hires / Fires' },
          { label: 'Okta Group Rules', sub: 'Matches Department', highlight: true },
          { label: 'Downstream Apps', sub: 'Wire, SAP, AWS, GitHub' },
        ],
        actionTip: 'Try clicking all three colored JML buttons at the top of Module 2!',
      },
      {
        id: 'dir-2',
        title: 'What Is SCIM 2.0?',
        badge: 'UNDER THE HOOD',
        durationSec: 15,
        headline: 'The REST/JSON language Okta uses to tell apps what to do',
        narration:
          'SCIM 2.0 is simply a standardized API message sent from Okta to an app like Wire Portal or SAP. When you hire someone, Okta sends HTTP POST to create the user. When they switch teams, it sends PATCH. When they leave, it sends DELETE to deactivate them and kill their access.',
        keyPoints: [
          'POST /scim/v2/Users → Create a brand new user account (HTTP 201).',
          'PATCH /scim/v2/Users/id → Update department or roles (HTTP 200).',
          'DELETE /scim/v2/Users/id → Deactivate account immediately (HTTP 204).',
        ],
        flowDiagram: [
          { label: 'POST (Joiner)', sub: 'Create Account' },
          { label: 'PATCH (Mover)', sub: 'Update Roles', highlight: true },
          { label: 'DELETE (Leaver)', sub: 'Kill Access' },
        ],
        actionTip: 'Click each entry in the SCIM list at the bottom to inspect the real JSON payload.',
      },
    ],
  },
  {
    id: 'sso',
    moduleId: 'sso',
    title: 'SSO Protocols (SAML / OIDC) & Zero-Trust Policy',
    shortTitle: '3. SSO & Zero-Trust',
    durationLabel: '1:10',
    audienceTag: 'Authentication Deep Dive',
    summary:
      'See step-by-step how Single Sign-On actually works behind the scenes with SAML XML and OIDC JWT tokens — then test Okta’s Zero-Trust policy rules yourself.',
    quickSteps: [
      'Switch between "SAML 2.0 (SP-Initiated)", "IdP-Initiated", and "OIDC Auth Code + PKCE".',
      'Click Steps 1 through 5 to inspect the exact decoded XML Assertion or JWT token.',
      'Scroll to the Zero-Trust Sandbox, try changing Network Zone to "Impossible Travel", and click "Evaluate Policy".',
      'Complete at least 1 evaluation to unlock Lab 4 (+100 XP).',
    ],
    scenes: [
      {
        id: 'sso-1',
        title: 'SAML 2.0 vs. OIDC in Plain English',
        badge: 'PROTOCOLS',
        durationSec: 15,
        headline: 'Two different digital passports for Single Sign-On',
        narration:
          'Single Sign-On means you log into Okta once, and Okta vouches for you to every app. Older enterprise apps like SAP and Wire Portals use SAML 2.0, which sends a signed XML file called an Assertion. Modern web and mobile apps use OIDC, which sends lightweight JSON Web Tokens called JWTs.',
        keyPoints: [
          'SAML 2.0 (XML): classic enterprise apps. Always prefer SP-Initiated for CSRF safety.',
          'OIDC + PKCE (JSON): modern SPAs & mobile apps. PKCE blocks code interception.',
          'Never skip signature verification or Audience/Expiry checks!',
        ],
        flowDiagram: [
          { label: 'User Browser', sub: 'Requests App' },
          { label: 'Okta Checks MFA', sub: 'FIDO2 / FastPass', highlight: true },
          { label: 'Signed Pass Issued', sub: 'SAML XML or JWT' },
        ],
        actionTip: 'Step through the visualizer and click "Copy" on any XML or JWT payload.',
      },
      {
        id: 'sso-2',
        title: 'Zero-Trust Policy Evaluation',
        badge: 'DECISION ENGINE',
        durationSec: 15,
        headline: 'Never trust blindly — check device, network & risk every time',
        narration:
          'Zero-Trust means knowing the password is never enough. Okta asks: Who is this user? How sensitive is the app? Are they on a company-managed encrypted laptop? Is there weird travel? Depending on the answers, Okta responds ALLOW, CHALLENGE (ask for a hardware key), or DENY.',
        keyPoints: [
          'ALLOW: Managed encrypted laptop + Corporate network + Low risk.',
          'CHALLENGE: SOX app with medium/high risk or unmanaged laptop → Step up to FIDO2.',
          'DENY: Impossible travel or anonymous Tor proxy → Hard block.',
        ],
        flowDiagram: [
          { label: 'Sign-In Signals', sub: 'Role + App + Device' },
          { label: 'Policy Engine', sub: 'Evaluates Rules 0–3', highlight: true },
          { label: 'ALLOW / CHALLENGE / DENY', sub: 'Logged to SysLog' },
        ],
        actionTip: 'Test a "Corporate" login first, then switch to "Anonymous Proxy" to see DENY fire!',
      },
    ],
  },
  {
    id: 'governance',
    moduleId: 'governance',
    title: 'Okta Identity Governance (OIG) & SOX Compliance',
    shortTitle: '4. OIG & SOX Workbench',
    durationLabel: '1:10',
    audienceTag: 'Audits & Controls',
    summary:
      'Learn how banks stop insider fraud with Separation of Duties (SoD) checks, handle emergency exceptions safely, and pass quarterly SOX audits with printable evidence.',
    quickSteps: [
      'Leave Priya Nair + Wire Payment Approver selected and click "Submit Access Request" to trigger a live SoD BLOCK (unlocks Lab 5, +250 XP).',
      'Try filling out the Time-Bound Exception form with a compensating control and expiry date.',
      'In the Q4 SOX UAR Campaign table below, click Approve, Revoke, or Escalate on flagged items.',
      'Click "Export Audit Evidence (PDF / Print)" to see the clean audit-ready report.',
    ],
    scenes: [
      {
        id: 'gov-1',
        title: 'Separation of Duties (SoD)',
        badge: 'PREVENTING FRAUD',
        durationSec: 15,
        headline: 'Never let one person both start AND approve a payment',
        narration:
          'Imagine one employee could create a $1 million wire transfer AND approve it themselves. That is a classic banking fraud risk. Separation of Duties automatically blocks toxic combinations like Wire Initiator plus Wire Approver, or Code Author plus Production Deployer.',
        keyPoints: [
          'Priya Nair already holds Wire Payment Initiator.',
          'Requesting Wire Payment Approver triggers an automatic SoD BLOCK.',
          'Emergency overrides require a written Compensating Control + Expiry Date.',
        ],
        flowDiagram: [
          { label: 'Existing: Initiator', sub: 'Can Draft Wires' },
          { label: 'Request: Approver', sub: 'SoD Engine Checks', highlight: true },
          { label: 'BLOCKED (SOX-FIN-01)', sub: 'Stops Dual-Control Fraud' },
        ],
        actionTip: 'Click "Submit Access Request" right away — the toxic test is pre-selected for you!',
      },
      {
        id: 'gov-2',
        title: 'Quarterly User Access Reviews (UAR)',
        badge: 'SOX ITGC',
        durationSec: 14,
        headline: 'Proving to auditors that access is still appropriate',
        narration:
          'Every quarter, SOX auditors ask banks to prove managers reviewed who has access to financial apps. Rather than blindly clicking Approve on everything, Governance Analyzer highlights risky items—like terminated contractors or accounts unused for 90+ days—so reviewers focus where it matters.',
        keyPoints: [
          'Revoking a UAR item immediately removes that entitlement from the user.',
          'Escalating flags it for Security/Risk investigation.',
          'Export Audit Evidence uses clean print CSS to generate a PDF snapshot for auditors.',
        ],
        flowDiagram: [
          { label: 'Risk Signals', sub: 'Unused 90d / Termed' },
          { label: 'Manager Decision', sub: 'Approve / Revoke', highlight: true },
          { label: 'Audit Evidence', sub: 'SysLog + PDF Export' },
        ],
        actionTip: 'Revoke both contractors’ access here or in Module 2 to clean up the audit queue.',
      },
    ],
  },
  {
    id: 'threat',
    moduleId: 'threat',
    title: 'Identity Threat Protection (ITP) & Universal Logout',
    shortTitle: '5. Threat Protection (ITP)',
    durationLabel: '1:05',
    audienceTag: 'Stopping Active Attacks',
    summary:
      'What if a hacker steals a session cookie AFTER a user already logged in? Simulate live attacks and kill every active app session simultaneously with Universal Logout.',
    quickSteps: [
      'Click any of the 3 attack buttons (Cookie Hijack, Impossible Travel, or EDR Compromise).',
      'Watch Elena Vance’s Live User Risk Score spike into CRITICAL red.',
      'Click "Execute Universal Logout (All Apps)" to terminate all active sessions at once (unlocks Lab 6, +250 XP).',
    ],
    scenes: [
      {
        id: 'thr-1',
        title: 'Security Does Not Stop at Login',
        badge: 'CONTINUOUS ZERO-TRUST',
        durationSec: 15,
        headline: 'Detecting hijacked sessions mid-flight with SSF / CAEP',
        narration:
          'Traditional security only checks you at the login screen. But what if malware steals your session cookie 5 minutes later? Using the Shared Signals Framework, tools like CrowdStrike EDR stream real-time danger signals straight into Okta so risk spikes immediately.',
        keyPoints: [
          'Cookie Hijack: same session suddenly appears from Frankfurt proxy.',
          'Impossible Travel: login attempt from Tokyo 9 minutes after New York.',
          'EDR Compromise: laptop reports credential dumping via SSF / CAEP.',
        ],
        flowDiagram: [
          { label: 'Active Session', sub: 'User Already Logged In' },
          { label: 'Threat / SSF Alert', sub: 'Risk Spikes to 90+', highlight: true },
          { label: 'Universal Logout', sub: 'Kills All App Sessions' },
        ],
        actionTip: 'Trigger an attack first, then click the red Universal Logout button to watch all 3 green session cards turn TERMINATED!',
      },
    ],
  },
  {
    id: 'privileged',
    moduleId: 'privileged',
    title: 'Privileged Access (OPA) & AI Agent Governance',
    shortTitle: '6. Privileged & AI Agents',
    durationLabel: '1:10',
    audienceTag: 'Tier-0 & AI Security',
    summary:
      'Stop giving admins permanent god-mode access with 2-hour Just-in-Time (JIT) vaults — and bring rogue "Shadow AI Agents" under governance with a human owner and kill-switch.',
    quickSteps: [
      'Enter a change ticket (e.g., CHG-99421) and click "Request & Approve 2h JIT Access" to start the live countdown (unlocks Lab 7, +200 XP).',
      'Scroll down to the AI Agent Registry and find "Treasury-Recon-Bot (Shadow AI)".',
      'Click "Onboard & Migrate to Agent SSO" (or "Kill-Switch") to govern it and unlock Lab 8 (+300 XP).',
    ],
    scenes: [
      {
        id: 'priv-1',
        title: 'Just-in-Time (JIT) Privileged Vault',
        badge: 'NO STANDING ADMINS',
        durationSec: 15,
        headline: 'Temporary admin keys that self-destruct after 2 hours',
        narration:
          'Standing admin accounts are the #1 target for ransomware. With Just-in-Time access, engineers have zero admin power normally. When an emergency hits, they enter a ticket number, get approved for exactly 2 hours, and the vault automatically revokes access when the timer hits zero.',
        keyPoints: [
          'Every grant requires a Change Ticket reference (audit trail).',
          'Live countdown timer shows exact remaining privilege window.',
          'You can click "Revoke Early" at any moment.',
        ],
        flowDiagram: [
          { label: 'Ticket + Reason', sub: 'CHG-99421' },
          { label: '2h JIT Grant', sub: 'Live Countdown', highlight: true },
          { label: 'Auto-Expire / Revoke', sub: 'Zero Standing Risk' },
        ],
        actionTip: 'Try requesting JIT access on the Production DB card to watch the timer tick live!',
      },
      {
        id: 'priv-2',
        title: 'Governing Shadow AI Agents',
        badge: 'NON-HUMAN IDENTITY',
        durationSec: 15,
        headline: 'AI bots need human owners, short-lived tokens, and a kill-switch',
        narration:
          'Banks are deploying AI agents everywhere—some without security knowing. Here, Treasury-Recon-Bot is scraping SAP finance data with a hardcoded static API key and no owner. You can onboard it with a Verified Human Owner and short-lived Agent SSO tokens, or hit the Agent Gateway kill-switch to cut it off instantly.',
        keyPoints: [
          'Shadow AI risk: static API keys never expire and bypass human MFA.',
          'Best practice: assign a Verified Human Owner + rotate to OIDC Agent SSO tokens.',
          'Emergency control: Agent Gateway Kill-Switch drops runtime traffic to 0 req/hr.',
        ],
        flowDiagram: [
          { label: 'Shadow AI Bot', sub: 'Static API Key' },
          { label: 'Onboard / Assign Owner', sub: 'Agent SSO OIDC', highlight: true },
          { label: 'Agent Gateway', sub: 'Instant Kill-Switch' },
        ],
        actionTip: 'Onboard or Kill-Switch Treasury-Recon-Bot to complete the Principal-level Lab 8!',
      },
    ],
  },
  {
    id: 'syslog',
    moduleId: 'syslog',
    title: 'System Log Inspector, Mastery Labs, Glossary & Quiz',
    shortTitle: '7. SysLog & Labs',
    durationLabel: '0:55',
    audienceTag: 'Evidence & Mastery',
    summary:
      'Your command center for verifying everything you did: complete all 8 live-validated labs, expand raw JSON audit logs, search the A–Z glossary, and test yourself with the 15-question quiz.',
    quickSteps: [
      'Use the "8 Mastery Labs" tab to see which hands-on challenges are completed and jump straight to unfinished modules.',
      'Open "Live SysLog" and click any event row to inspect its expandable JSON audit receipt.',
      'Search any banking IAM term in the "A–Z Glossary" tab.',
      'Challenge yourself with the 15-question "Architect Quiz" — every answer shows a full explanation.',
    ],
    scenes: [
      {
        id: 'log-1',
        title: 'Every Action Leaves an Immutable Receipt',
        badge: 'SYSTEM LOG (SYSLOG)',
        durationSec: 15,
        headline: 'If it isn’t in the System Log, it didn’t happen for auditors',
        narration:
          'Every single action you take across Modules 1 through 6 writes a structured JSON event to the System Log. Use the filter chips at the top to zoom in on drift remediations, sign-on evaluations, SoD violations, or Universal Logouts. Click any row to expand the raw JSON payload.',
        keyPoints: [
          'Filter chips mimic real Okta System Log search queries.',
          'Shows actor, target, IP, severity, outcome, and exact timestamp.',
          'Auditors rely on SysLog to verify incidents and SOX controls.',
        ],
        flowDiagram: [
          { label: 'Actions in Modules 1–6', sub: 'Click Any Button' },
          { label: 'Structured Event', sub: 'JSON + Outcome', highlight: true },
          { label: 'Audit Proof', sub: 'Filter & Inspect' },
        ],
        actionTip: 'Switch between the 4 tabs above to explore Labs, SysLog, Glossary, and Quiz!',
      },
    ],
  },
];

export const EXPLAINER_MAP: Record<ExplainerId, ModuleExplainer> = MODULE_EXPLAINERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ExplainerId, ModuleExplainer>
);
