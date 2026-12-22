# IdentityFabric — Enterprise Okta & Banking IAM Mastery Platform

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Orion4196/identity-fabric)
[![License: MIT](https://img.shields.io/badge/License-MIT-007DC1.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)

**IdentityFabric** is a 100% client-side, interactive enterprise IAM simulation and mastery platform built for Tier-1 Banking Identity Architects, Okta Workforce Identity Cloud Administrators, and Senior IAM Managers.

Zero backend, zero API keys, and zero external dependencies at runtime. All tenant state, SysLog events, UAR certifications, lab completions, and mastery XP persist in `localStorage` with a single-click **Reset Tenant** button.

---

## Architecture Overview

```text
identity-fabric/
├── netlify.toml                    # Netlify build & SPA fallback routing
├── src/
│   ├── context/
│   │   └── TenantStateContext.tsx  # Central tenant store + localStorage persistence + reset
│   ├── data/
│   │   ├── seedData.ts             # Tier-1 Bank directory, apps, drift items, UAR, vault, AI agents
│   │   ├── protocolTemplates.ts    # Realistic SAML 2.0 XML & OIDC/OAuth 2.0 PKCE JWT templates
│   │   ├── glossaryData.ts         # Explain Mode term definitions + A–Z IAM Glossary
│   │   └── labsData.ts             # 8 live-validated Mastery Labs + 15-question Architect Quiz
│   ├── components/
│   │   ├── common/                 # ExplainTerm tooltips, StatusPill, JsonViewer
│   │   └── layout/                 # Okta-inspired Admin Console Sidebar, TopBar, AppShell
│   └── modules/
│       ├── executive/              # Module 1: Executive Posture, KRIs & Config Drift Monitor
│       ├── directory/              # Module 2: Universal Directory, Workday JML & SCIM 2.0 Lab
│       ├── sso/                    # Module 3: SAML/OIDC Visualizer & Zero-Trust Policy Sandbox
│       ├── governance/             # Module 4: OIG Access Requests, SoD, Exceptions & SOX UAR
│       ├── threat/                 # Module 5: ITP Risk Escalation, SSF/CAEP & Universal Logout
│       ├── privileged/             # Module 6: OPA JIT Vault & Non-Human / AI Agent Registry
│       └── syslog/                 # Module 7: Live System Log, 8 Labs, Glossary & Assessment
```

---

## Core Interactive Modules

1. **Executive IAM Posture & KRI Command** — RAG Risk Appetite thresholds across Phishing-Resistant MFA (FIDO2 / FastPass), Leaver SLA compliance, Orphaned/Dormant accounts, Standing vs. JIT privileged access, and Open SOX SoD violations. Includes a live **Configuration Drift Monitor** with 1-click remediation.
2. **Universal Directory & Lifecycle Management (Workday JML + SCIM 2.0)** — Simulate HR-driven Joiner, Mover (privilege creep), and Leaver events with dynamic Group Rules and inspectable `POST` / `PATCH` / `DELETE` SCIM 2.0 JSON payloads to downstream SOX-scoped apps.
3. **SSO, Authentication Protocols & Zero-Trust Policy Simulator** — Step-by-step interactive **SAML 2.0 (SP/IdP-Initiated)** vs. **OIDC / OAuth 2.0 Authorization Code + PKCE** flow visualizer with decoded XML Assertions and JWTs, plus a **Device Assurance & Zero-Trust Policy Evaluator**.
4. **Okta Identity Governance (OIG) & SOX Compliance Workbench** — Self-service entitlement requests with live **Separation of Duties (SoD)** Allow/Warn/Block enforcement, a **Time-Bound Exception Workflow**, and a quarterly **SOX ITGC User Access Review (UAR)** campaign with printable `@media print` audit evidence export.
5. **Identity Threat Protection (ITP) & Universal Logout** — Post-authentication threat simulator (Session Cookie Hijacking, Impossible Travel, EDR SSF/CAEP Endpoint Compromise) driving real-time risk escalation and cross-app **Universal Logout**.
6. **Privileged Access (OPA) & AI Agent Identity Governance** — **JIT Vault** with ticket validation, manager approval, and 2-hour auto-expiry countdown, plus an **AI Agent Registry** to onboard Shadow AI agents with Verified Human Owners, replace static API keys with scoped Agent SSO tokens, and execute an **Agent Gateway** kill-switch.
7. **System Log (SysLog) Inspector & Senior Manager Mastery Labs** — Live event stream with filter chips and expandable JSON payloads, **8 real-action-validated Mastery Labs**, a searchable **A–Z Okta & Banking IAM Glossary**, and a **15-Question Senior Manager & Architect Assessment**.

---

## Banking IAM Use Cases Covered

- **SOX ITGC** compliance (Access Provisioning, Timely Deprovisioning `<24h`, Quarterly UAR Evidence)
- **Separation of Duties (SoD)** toxic combinations (*Wire Initiator + Wire Approver*, *Code Author + Prod Deployer*)
- **Zero-Trust & Device Assurance** (FIDO2 WebAuthn, Okta FastPass, disk encryption, managed posture, network zones)
- **SAML 2.0 & OIDC Troubleshooting** (ACS URL mismatch remediation, PKCE code verifier flow)
- **Continuous Identity Threat Protection** (Shared Signals Framework / CAEP, Universal Logout)
- **Non-Human & AI Agent Governance** (Shadow AI discovery, Verified Human Ownership, runtime kill-switch)

---

## Local Setup

```bash
git clone https://github.com/your-org/identity-fabric.git
cd identity-fabric
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To build for production:

```bash
npm run build
```

---

## Deploy to Netlify

This repository includes a ready-to-use `netlify.toml` with SPA fallback routing (`/* -> /index.html 200`):

1. Push this repository to GitHub.
2. In Netlify, select **Add new site → Import an existing project**.
3. Choose the repository. Netlify will automatically detect:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**.

---

## License

Released under the [MIT License](LICENSE).
