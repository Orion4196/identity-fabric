import type { GlossaryEntry } from '../types/iam';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'SAML Assertion',
    key: 'saml assertion',
    category: 'Federation Protocols',
    definition: 'A digitally signed XML statement issued by an Identity Provider (Okta) asserting a user’s identity, authentication context, and group attributes to a Service Provider.',
    bankingRiskImpact: 'An improperly validated assertion (missing signature check, wide NotOnOrAfter window, or ACS URL mismatch) allows authentication bypass or blocks critical settlement apps.',
    interviewTalkingPoint: 'I enforce SP-initiated SAML with strict AudienceRestriction, <=5-minute validity windows, automated certificate rotation monitoring, and zero legacy unsigned assertions for SOX apps.',
  },
  {
    term: 'OIDC ID Token',
    key: 'oidc id token',
    category: 'Federation Protocols',
    definition: 'A signed JSON Web Token (JWT) issued by an OpenID Connect provider containing user identity claims (`sub`, `email`, `amr`, `aud`, `exp`) for authentication purposes.',
    bankingRiskImpact: 'Passing an ID Token to backend APIs instead of a scoped Access Token breaks least-privilege authorization and widens blast radius if intercepted.',
    interviewTalkingPoint: 'In architecture reviews, I strictly separate authentication (ID Token) from authorization (short-lived Access Token with audience-bound scopes) and mandate Authorization Code + PKCE for all SPAs and native apps.',
  },
  {
    term: 'SCIM 2.0',
    key: 'scim 2.0',
    category: 'Lifecycle Management',
    definition: 'System for Cross-domain Identity Management (RFC 7643/7644) — a standardized REST/JSON protocol to automate user provisioning (`POST`), updates (`PATCH`), and deprovisioning (`DELETE`/deactivate).',
    bankingRiskImpact: 'Manual CSV/ticket-based deprovisioning routinely breaches the <24-hour banking leaver SLA, creating orphaned SOX accounts and audit findings.',
    interviewTalkingPoint: 'We prioritize SCIM 2.0 on every Tier-1/SOX application so a Workday termination event propagates deactivation in seconds, generating immutable SysLog audit evidence.',
  },
  {
    term: 'Workday/XaaS',
    key: 'workday/xaas',
    category: 'Lifecycle Management',
    definition: 'HR-as-a-Source (Workday) paired with Extended-as-a-Source (XaaS) patterns where authoritative HR lifecycle records drive real-time Joiner, Mover, and Leaver (JML) automation inside Okta.',
    bankingRiskImpact: 'Split-brain HR sources or delayed batch syncs allow terminated contractors to retain active access to Core Banking or Wire portals.',
    interviewTalkingPoint: 'I treat Workday/HR as the single source of truth for identity state, complemented by real-time event hooks and automated Mover privilege-creep revocation rules.',
  },
  {
    term: 'Group Rules',
    key: 'group rules',
    category: 'Lifecycle Management',
    definition: 'Dynamic attribute-based expressions in Okta Universal Directory that automatically assign or remove users from groups and downstream apps when HR attributes change.',
    bankingRiskImpact: 'Without deterministic Group Rules, movers accumulate "toxic combinations" of entitlements across departments (privilege creep).',
    interviewTalkingPoint: 'Group Rules should be version-controlled, paired with RBAC/ABAC governance reviews, and monitored for broad wildcard rules that could accidentally grant SOX entitlements.',
  },
  {
    term: 'SOX ITGC',
    key: 'sox itgc',
    category: 'Governance & Compliance',
    definition: 'Sarbanes-Oxley Information Technology General Controls governing logical access: timely provisioning, <24h deprovisioning, quarterly User Access Reviews (UAR), and change management.',
    bankingRiskImpact: 'A single material weakness in ITGC access controls can invalidate financial reporting assurance and trigger regulatory fines and board escalations.',
    interviewTalkingPoint: 'I design IAM controls "audit-ready by default"—every grant, exception, revocation, and UAR decision maps to an immutable SysLog event for 1-click evidence export.',
  },
  {
    term: 'SoD',
    key: 'sod',
    category: 'Governance & Compliance',
    definition: 'Separation of Duties — a preventive control ensuring no single identity holds mutually exclusive privileges that enable fraud or unreviewed production changes.',
    bankingRiskImpact: 'Toxic combinations like *Wire Initiator + Wire Approver* or *Code Author + Prod Deployer* expose Tier-1 banks to internal embezzlement and regulatory sanctions.',
    interviewTalkingPoint: 'We embed preventive SoD checks directly at request time inside OIG, escalating true emergencies through time-bound exception workflows with documented compensating controls.',
  },
  {
    term: 'JIT',
    key: 'jit',
    category: 'Privileged Access',
    definition: 'Just-in-Time access — granting elevated privileges strictly for the duration of an approved task (e.g., 2 hours) before automatically revoking them.',
    bankingRiskImpact: 'Standing admin accounts are the #1 lateral movement target for ransomware and insider threats in banking infrastructure.',
    interviewTalkingPoint: 'Our target KRI is >85% JIT ratio for Tier-0/Production access, eliminating standing privileges with mandatory ticket references, peer approval, and session recording.',
  },
  {
    term: 'SSF/CAEP',
    key: 'ssf/caep',
    category: 'Threat Protection',
    definition: 'Shared Signals Framework / Continuous Access Evaluation Protocol — open standards allowing EDR/CASB/XDR tools to stream real-time risk and device compromise signals directly to Okta.',
    bankingRiskImpact: 'Without continuous post-auth signals, a stolen session cookie or compromised laptop remains valid until the static session timeout expires.',
    interviewTalkingPoint: 'SSF/CAEP shifts banking IAM from point-in-time login checks to continuous Zero-Trust enforcement, triggering automated step-up or Universal Logout within seconds.',
  },
  {
    term: 'Universal Logout',
    key: 'universal logout',
    category: 'Threat Protection',
    definition: 'An Okta Identity Threat Protection capability that simultaneously revokes a user’s Okta session and terminates active sessions across integrated SaaS and core banking apps.',
    bankingRiskImpact: 'Revoking only the IdP session leaves active SP cookies alive in AWS, SAP, or Wire portals, allowing attackers to continue exfiltrating data or executing transfers.',
    interviewTalkingPoint: 'For high-risk Treasury and Privileged roles, we pair SSF/CAEP alerts with automated Universal Logout workflows and measure Mean Time to Contain (MTTC) as a board KRI.',
  },
  {
    term: 'Device Assurance',
    key: 'device assurance',
    category: 'Zero-Trust',
    definition: 'Continuous evaluation of endpoint security posture (managed status, disk encryption, OS patch level, EDR running, FastPass binding) inside Okta Authentication Policies.',
    bankingRiskImpact: 'Allowing unmanaged BYOD laptops to access SOX-scoped portals exposes credentials and downloaded client data outside DLP controls.',
    interviewTalkingPoint: 'Device Assurance lets us move beyond binary network VPN trust—combining hardware-backed FastPass keys with real-time EDR posture checks.',
  },
  {
    term: 'Config Drift',
    key: 'config drift',
    category: 'Operations & Risk',
    definition: 'Unintended or unauthorized deviation of IAM tenant policies (MFA rules, session timeouts, ACS URLs) from the approved banking security baseline.',
    bankingRiskImpact: 'A single temporary "break-glass" bypass left enabled—like a legacy password-only rule—silently dismantles Zero-Trust controls on critical payment portals.',
    interviewTalkingPoint: 'We manage Okta configuration via Terraform/GitOps with automated drift detection and real-time SysLog alerting to catch manual console changes immediately.',
  },
  {
    term: 'Agent Gateway',
    key: 'agent gateway',
    category: 'AI & Non-Human IAM',
    definition: 'A centralized policy enforcement point that authenticates, scopes, logs, and can instantly kill-switch runtime access for autonomous AI Agents and non-human workloads.',
    bankingRiskImpact: 'Shadow AI agents holding static API keys bypass human MFA, lack ownership accountability, and create massive unmonitored data exfiltration paths.',
    interviewTalkingPoint: 'We govern AI agents as first-class identities: mandatory Verified Human Owner, short-lived scoped OIDC tokens instead of static keys, and an instant Agent Gateway kill-switch.',
  },
  {
    term: 'FIDO2 / WebAuthn',
    key: 'fido2',
    category: 'Zero-Trust',
    definition: 'Asymmetric cryptography-based phishing-resistant MFA standard binding authentication to the exact origin domain via hardware security keys or platform authenticators.',
    bankingRiskImpact: 'Eliminates Adversary-in-the-Middle (AiTM) phishing proxy attacks that routinely defeat SMS OTP and TOTP push notifications.',
    interviewTalkingPoint: 'Our executive KRI tracks phishing-resistant MFA coverage toward 100% for privileged, Treasury, and SOX-scoped populations.',
  },
  {
    term: 'PKCE',
    key: 'pkce',
    category: 'Federation Protocols',
    definition: 'Proof Key for Code Exchange (RFC 7636) — cryptographically binds an OAuth 2.0 authorization code to the initiating client via a SHA-256 `code_challenge` and `code_verifier`.',
    bankingRiskImpact: 'Prevents authorization code interception attacks in browser-based SPAs and mobile banking apps.',
    interviewTalkingPoint: 'We require S256 PKCE for all public and confidential OAuth 2.0 clients as defense-in-depth.',
  },
  {
    term: 'Access Certification (UAR)',
    key: 'uar',
    category: 'Governance & Compliance',
    definition: 'Periodic review campaign where app owners and managers attest whether each user’s current entitlements remain necessary for their job role.',
    bankingRiskImpact: 'Rubber-stamping reviews leaves dormant and over-privileged accounts active, creating immediate SOX audit exceptions.',
    interviewTalkingPoint: 'We augment reviewers with risk signals—90-day inactivity, peer outliers, HR termination flags—to eliminate review fatigue and focus scrutiny on toxic access.',
  },
];

export const EXPLAIN_TERM_MAP: Record<string, GlossaryEntry> = GLOSSARY_ENTRIES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    acc[item.term.toLowerCase()] = item;
    return acc;
  },
  {} as Record<string, GlossaryEntry>
);
