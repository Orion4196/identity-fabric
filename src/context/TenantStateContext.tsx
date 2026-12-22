import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type {
  TenantState,
  ModuleId,
  ThemeMode,
  SysLogEvent,
  ScimPayloadLog,
  DirectoryUser,
  UarDecision,
} from '../types/iam';
import { createInitialTenantState } from '../data/seedData';
import { MASTERY_LABS } from '../data/labsData';

const STORAGE_KEY = 'identityfabric_tenant_state_v1';
const THEME_KEY = 'identityfabric_theme_v1';

interface KRISummary {
  phishingResistantMfaPct: number;
  leaverSlaPct: number;
  orphanedCount: number;
  jitRatioPct: number;
  openSodViolations: number;
  overdueReviews: number;
  activeDrifts: number;
}

interface TenantContextValue {
  state: TenantState;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  explainMode: boolean;
  setExplainMode: (on: boolean) => void;
  kris: KRISummary;
  xp: number;
  maxXp: number;
  masteryRank: string;
  toast: { id: number; message: string; tone: 'success' | 'warn' | 'danger' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'warn' | 'danger' | 'info') => void;
  resetTenant: () => void;
  // Actions
  remediateDrift: (driftId: string) => void;
  triggerJoinerTreasury: () => void;
  triggerMoverDevToWire: () => void;
  deprovisionUser: (userId: string) => void;
  recordZeroTrustEval: (details: {
    userRole: string;
    targetApp: string;
    networkZone: string;
    posture: string;
    riskLevel: string;
    outcome: 'ALLOW' | 'CHALLENGE' | 'DENY';
    ruleMatched: string;
  }) => void;
  submitAccessRequest: (input: {
    userId: string;
    bundleId: string;
    justification: string;
    exceptionReason?: string;
    compensatingControl?: string;
    expiryDate?: string;
  }) => { decision: 'APPROVED' | 'BLOCKED_SOD' | 'EXCEPTION_APPROVED'; conflictName?: string };
  reviewUarItem: (itemId: string, decision: UarDecision, note?: string) => void;
  triggerThreatEvent: (type: 'SESSION_HIJACK' | 'IMPOSSIBLE_TRAVEL' | 'EDR_COMPROMISE') => void;
  executeUniversalLogout: (threatId?: string) => void;
  grantJitAccess: (resourceId: string, userName: string, ticketRef: string, reason: string) => void;
  revokeJitAccess: (resourceId: string) => void;
  onboardAiAgent: (agentId: string, ownerEmail: string) => void;
  killSwitchAiAgent: (agentId: string) => void;
  answerQuiz: (questionId: string, optionIndex: number) => void;
  addSysLog: (event: Omit<SysLogEvent, 'id' | 'published'>) => void;
}

const TenantStateContext = createContext<TenantContextValue | null>(null);

const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function evaluateLabs(s: TenantState): string[] {
  const completed = new Set(s.completedLabs);

  // Lab 1: MFA policy drift remediated on Wire/Payment Portal
  const drift1 = s.configDrifts.find((d) => d.id === 'drift-1');
  if (drift1?.remediated) completed.add('lab-1');

  // Lab 2: SAML ACS URL mismatch fixed
  const drift3 = s.configDrifts.find((d) => d.id === 'drift-3');
  if (drift3?.remediated || s.samlFixed) completed.add('lab-2');

  // Lab 3: Both orphaned contractor accounts contained
  const activeOrphans = s.users.filter((u) => u.orphaned && u.status === 'ACTIVE').length;
  if (activeOrphans === 0) completed.add('lab-3');

  // Lab 4: Zero-Trust evaluation run
  if (s.zeroTrustEvaluations > 0) completed.add('lab-4');

  // Lab 5: Blocked SoD conflict
  if (s.sodBlockedCount > 0) completed.add('lab-5');

  // Lab 6: Universal logout executed
  if (s.universalLogoutsExecuted > 0) completed.add('lab-6');

  // Lab 7: JIT grant issued
  if (s.jitRequestsApproved > 0) completed.add('lab-7');

  // Lab 8: Shadow AI agent governed or killed
  if (s.shadowAgentsGoverned > 0) completed.add('lab-8');

  return Array.from(completed);
}

function getMasteryRank(xp: number): string {
  if (xp >= 1400) return 'Banking IAM Senior Manager';
  if (xp >= 1000) return 'IAM Architect';
  if (xp >= 600) return 'Identity Engineer';
  if (xp >= 250) return 'Okta Admin';
  return 'IAM Explorer';
}

export const TenantStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TenantState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as TenantState;
      }
    } catch {
      // Fallback to fresh seed data
    }
    return createInitialTenantState();
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [activeModule, setActiveModule] = useState<ModuleId>('executive');
  const [explainMode, setExplainMode] = useState<boolean>(true);
  const [toast, setToast] = useState<TenantContextValue['toast']>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'warn' | 'danger' | 'info' = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4200);
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const commitState = useCallback((updater: (prev: TenantState) => TenantState) => {
    setState((prev) => {
      const next = updater(prev);
      const completedLabs = evaluateLabs(next);
      return {
        ...next,
        completedLabs,
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const makeLog = (event: Omit<SysLogEvent, 'id' | 'published'>): SysLogEvent => ({
    ...event,
    id: uid('log'),
    published: new Date().toISOString(),
  });

  const makeScim = (
    method: 'POST' | 'PATCH' | 'DELETE',
    endpoint: string,
    appName: string,
    userEmail: string,
    statusCode: number,
    payload: Record<string, unknown>
  ): ScimPayloadLog => ({
    id: uid('scim'),
    timestamp: new Date().toISOString(),
    method,
    endpoint,
    appName,
    userEmail,
    statusCode,
    payload,
  });

  const resetTenant = useCallback(() => {
    const fresh = createInitialTenantState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Tenant state restored to initial Tier-1 banking baseline.', 'info');
  }, [showToast]);

  const addSysLog = useCallback(
    (event: Omit<SysLogEvent, 'id' | 'published'>) => {
      commitState((prev) => ({
        ...prev,
        sysLogs: [makeLog(event), ...prev.sysLogs].slice(0, 120),
      }));
    },
    [commitState]
  );

  const remediateDrift = useCallback(
    (driftId: string) => {
      commitState((prev) => {
        const target = prev.configDrifts.find((d) => d.id === driftId);
        if (!target || target.remediated) return prev;

        const now = new Date().toISOString();
        const configDrifts = prev.configDrifts.map((d) =>
          d.id === driftId ? { ...d, remediated: true, remediatedAt: now } : d
        );

        const apps = prev.apps.map((app) => {
          if (app.id !== target.appId) return app;
          if (driftId === 'drift-1') {
            return { ...app, mfaPolicy: 'Phishing-Resistant FIDO2' as const, configIssue: undefined };
          }
          if (driftId === 'drift-2') {
            return { ...app, sessionTimeoutMinutes: 15, configIssue: undefined };
          }
          if (driftId === 'drift-3') {
            return { ...app, acsUrl: app.expectedAcsUrl, configIssue: undefined };
          }
          return app;
        });

        const log = makeLog({
          eventType: 'policy.config_drift.remediated',
          severity: 'INFO',
          outcome: 'REMEDIATED',
          actor: 'IAM Architect (Console)',
          target: target.appName,
          displayMessage: `Remediated drift: ${target.title}`,
          clientIp: '10.24.0.5',
          payload: {
            driftId,
            restoredBaseline: target.baseline,
            previousValue: target.detectedValue,
          },
        });

        return {
          ...prev,
          configDrifts,
          apps,
          samlFixed: prev.samlFixed || driftId === 'drift-3',
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('Policy drift remediated and logged to System Log.', 'success');
    },
    [commitState, showToast]
  );

  const triggerJoinerTreasury = useCallback(() => {
    const email = `sofia.patel.${Math.floor(10 + Math.random() * 89)}@meridianbank.com`;
    commitState((prev) => {
      const newUser: DirectoryUser = {
        id: uid('u'),
        employeeId: `EMP-${Math.floor(10600 + Math.random() * 300)}`,
        firstName: 'Sofia',
        lastName: 'Patel',
        displayName: 'Sofia Patel',
        email,
        title: 'Treasury Operations Analyst',
        businessUnit: 'Treasury & Wire Ops',
        userType: 'Employee',
        status: 'ACTIVE',
        mfaMethod: 'FIDO2 / FastPass',
        riskLevel: 'LOW',
        riskScore: 10,
        manager: 'Elena Vance',
        location: 'New York, US',
        groups: ['GRP_ALL_EMPLOYEES', 'GRP_TREASURY_OPS', 'GRP_WIRE_INITIATORS', 'GRP_SOX_SCOPED'],
        dormantDays: 0,
        appAssignments: [
          {
            appId: 'app-wire',
            appName: 'Wire/Payment Portal',
            entitlement: 'Wire Payment Initiator',
            soxScoped: true,
            assignedAt: new Date().toISOString().slice(0, 10),
            lastUsedDaysAgo: 0,
            activeSession: false,
          },
          {
            appId: 'app-sap',
            appName: 'SAP Finance',
            entitlement: 'Treasury Reporter',
            soxScoped: true,
            assignedAt: new Date().toISOString().slice(0, 10),
            lastUsedDaysAgo: 0,
            activeSession: false,
          },
        ],
      };

      const scim1 = makeScim('POST', '/scim/v2/Users', 'Wire/Payment Portal', email, 201, {
        schemas: ['urn:ietf:params:scim:schemas:core:2.0:User'],
        userName: email,
        name: { givenName: 'Sofia', familyName: 'Patel' },
        active: true,
        department: 'Treasury & Wire Ops',
        roles: [{ value: 'Wire Payment Initiator', primary: true }],
        source: 'Workday/XaaS HR Feed',
      });

      const log = makeLog({
        eventType: 'application.provision.user.push',
        severity: 'INFO',
        outcome: 'SUCCESS',
        actor: 'Workday HR-as-a-Source',
        target: email,
        displayMessage: `Joiner onboarded via Group Rules -> SCIM 2.0 POST provisioned Wire/Payment Portal & SAP Finance`,
        clientIp: '10.24.2.10',
        payload: {
          employeeId: newUser.employeeId,
          businessUnit: newUser.businessUnit,
          groupsAssigned: newUser.groups,
          scimStatus: 201,
        },
      });

      return {
        ...prev,
        users: [newUser, ...prev.users],
        scimLogs: [scim1, ...prev.scimLogs],
        sysLogs: [log, ...prev.sysLogs],
      };
    });
    showToast(`Joiner onboarded (${email}) with SCIM 2.0 POST push.`, 'success');
  }, [commitState, showToast]);

  const triggerMoverDevToWire = useCallback(() => {
    commitState((prev) => {
      const targetUser = prev.users.find((u) => u.id === 'u-3') || prev.users.find((u) => u.businessUnit === 'Core Engineering' && u.status === 'ACTIVE');
      if (!targetUser) return prev;

      const updatedUsers = prev.users.map((u) => {
        if (u.id !== targetUser.id) return u;
        const alreadyMoved = u.appAssignments.some((a) => a.appName === 'Wire/Payment Portal');
        if (alreadyMoved) return u;
        return {
          ...u,
          businessUnit: 'Treasury & Wire Ops' as const,
          title: 'Treasury Systems Engineer (Moved)',
          groups: Array.from(
            new Set([
              ...u.groups.filter((g) => g !== 'GRP_CORE_ENG'),
              'GRP_TREASURY_OPS',
              'GRP_SOX_SCOPED',
            ])
          ),
          riskLevel: 'HIGH' as const,
          riskScore: Math.max(u.riskScore, 68),
          appAssignments: [
            ...u.appAssignments,
            {
              appId: 'app-wire',
              appName: 'Wire/Payment Portal',
              entitlement: 'Wire Payment Initiator',
              soxScoped: true,
              assignedAt: new Date().toISOString().slice(0, 10),
              lastUsedDaysAgo: 0,
              activeSession: false,
            },
          ],
        };
      });

      const scimPatch = makeScim('PATCH', `/scim/v2/Users/${targetUser.employeeId}`, 'Wire/Payment Portal', targetUser.email, 200, {
        schemas: ['urn:ietf:params:scim:api:messages:2.0:PatchOp'],
        Operations: [
          { op: 'replace', path: 'department', value: 'Treasury & Wire Ops' },
          { op: 'add', path: 'roles', value: [{ value: 'Wire Payment Initiator' }] },
        ],
        warning: 'Privilege creep detected: retained GitHub Code Author from prior role',
      });

      const log = makeLog({
        eventType: 'user.lifecycle.mover_privilege_creep',
        severity: 'WARN',
        outcome: 'CHALLENGE',
        actor: 'Workday/XaaS Group Rules',
        target: targetUser.displayName,
        displayMessage: `Mover event: ${targetUser.displayName} transferred to Treasury & Wire Ops (retained GitHub Code Author — review recommended)`,
        clientIp: '10.24.2.10',
        payload: {
          userId: targetUser.id,
          fromBU: 'Core Engineering',
          toBU: 'Treasury & Wire Ops',
          retainedLegacyEntitlement: 'Code Author (Payments Repo)',
        },
      });

      return {
        ...prev,
        users: updatedUsers,
        scimLogs: [scimPatch, ...prev.scimLogs],
        sysLogs: [log, ...prev.sysLogs],
      };
    });
    showToast('Mover event executed! Privilege creep alert logged to SysLog.', 'warn');
  }, [commitState, showToast]);

  const deprovisionUser = useCallback(
    (userId: string) => {
      commitState((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (!target || target.status === 'DEPROVISIONED') return prev;

        const now = new Date().toISOString();
        const users = prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                status: 'DEPROVISIONED' as const,
                orphaned: false,
                terminatedAt: now,
                deprovisionedWithinSla: true,
                riskLevel: 'LOW' as const,
                riskScore: 0,
                appAssignments: u.appAssignments.map((a) => ({ ...a, activeSession: false })),
              }
            : u
        );

        const scimDel = makeScim(
          'DELETE',
          `/scim/v2/Users/${target.employeeId}`,
          target.appAssignments[0]?.appName || 'Core Banking',
          target.email,
          204,
          {
            action: 'DEACTIVATE_AND_REVOKE_SESSIONS',
            active: false,
            revokedApps: target.appAssignments.map((a) => a.appName),
            slaElapsedMinutes: 2,
          }
        );

        const log = makeLog({
          eventType: 'user.lifecycle.deactivate',
          severity: 'INFO',
          outcome: 'SUCCESS',
          actor: 'Workday Leaver / Okta Lifecycle',
          target: target.displayName,
          displayMessage: `Deprovisioned ${target.displayName} via SCIM 2.0 DELETE across ${target.appAssignments.length} SOX app(s) (<24h SLA met)`,
          clientIp: '10.24.2.10',
          payload: {
            userId: target.id,
            email: target.email,
            revokedApps: target.appAssignments.map((a) => a.appName),
            slaCompliance: 'MET (< 5 mins)',
          },
        });

        return {
          ...prev,
          users,
          scimLogs: [scimDel, ...prev.scimLogs],
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('User deactivated via SCIM 2.0 & active sessions terminated.', 'success');
    },
    [commitState, showToast]
  );

  const recordZeroTrustEval = useCallback(
    (details: {
      userRole: string;
      targetApp: string;
      networkZone: string;
      posture: string;
      riskLevel: string;
      outcome: 'ALLOW' | 'CHALLENGE' | 'DENY';
      ruleMatched: string;
    }) => {
      commitState((prev) => {
        const log = makeLog({
          eventType: 'policy.evaluate_sign_on',
          severity: details.outcome === 'DENY' ? 'ERROR' : details.outcome === 'CHALLENGE' ? 'WARN' : 'INFO',
          outcome: details.outcome,
          actor: details.userRole,
          target: details.targetApp,
          displayMessage: `Zero-Trust policy evaluated: ${details.outcome} — ${details.ruleMatched}`,
          clientIp: details.networkZone.includes('Proxy') ? '185.220.101.4' : '10.12.44.18',
          payload: details,
        });
        return {
          ...prev,
          zeroTrustEvaluations: prev.zeroTrustEvaluations + 1,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast(`Policy Evaluation: ${details.outcome} (${details.targetApp})`, details.outcome === 'DENY' ? 'danger' : details.outcome === 'CHALLENGE' ? 'warn' : 'success');
    },
    [commitState, showToast]
  );

  const submitAccessRequest = useCallback(
    (input: {
      userId: string;
      bundleId: string;
      justification: string;
      exceptionReason?: string;
      compensatingControl?: string;
      expiryDate?: string;
    }) => {
      const user = state.users.find((u) => u.id === input.userId);
      const bundle = state.entitlements.find((e) => e.id === input.bundleId);
      if (!user || !bundle) {
        return { decision: 'APPROVED' as const };
      }

      // Compute SoD toxic combination synchronously so both return value & toast are accurate in React 19
      let conflictName: string | undefined;
      if (bundle.toxicWith?.length) {
        for (const toxicId of bundle.toxicWith) {
          const toxicBundle = state.entitlements.find((e) => e.id === toxicId);
          if (
            toxicBundle &&
            user.appAssignments.some(
              (a) =>
                a.entitlement.toLowerCase().includes(toxicBundle.name.toLowerCase().split(' ')[0]) &&
                a.entitlement.toLowerCase().includes(toxicBundle.name.toLowerCase().split(' ')[2] || '')
            )
          ) {
            conflictName = toxicBundle.name;
            break;
          }
        }
        if (!conflictName && bundle.id === 'ent-wire-approve' && user.appAssignments.some((a) => a.entitlement.includes('Initiator'))) {
          conflictName = 'Wire Payment Initiator';
        }
        if (!conflictName && bundle.id === 'ent-wire-init' && user.appAssignments.some((a) => a.entitlement.includes('Approver'))) {
          conflictName = 'Wire Payment Approver';
        }
        if (!conflictName && bundle.id === 'ent-prod-deploy' && user.appAssignments.some((a) => a.entitlement.includes('Code Author'))) {
          conflictName = 'Code Author (Payments Repo)';
        }
        if (!conflictName && bundle.id === 'ent-code-author' && user.appAssignments.some((a) => a.entitlement.includes('Prod Admin'))) {
          conflictName = 'AWS Prod Admin / Deployer';
        }
      }

      const hasException = Boolean(input.compensatingControl?.trim() && input.expiryDate?.trim());

      if (conflictName && !hasException) {
        commitState((prev) => {
          const req = {
            id: uid('req'),
            timestamp: new Date().toISOString(),
            userId: user.id,
            userName: user.displayName,
            bundleId: bundle.id,
            bundleName: bundle.name,
            justification: input.justification,
            decision: 'BLOCKED_SOD' as const,
            sodConflictWith: conflictName,
          };
          const log = makeLog({
            eventType: 'governance.sod.violation',
            severity: 'ERROR',
            outcome: 'DENY',
            actor: user.displayName,
            target: bundle.name,
            displayMessage: `SoD BLOCKED: ${user.displayName} requested ${bundle.name} while holding ${conflictName}`,
            clientIp: '10.24.0.8',
            payload: { userId: user.id, bundleId: bundle.id, conflictWith: conflictName, reason: bundle.toxicReason },
          });
          return {
            ...prev,
            sodBlockedCount: prev.sodBlockedCount + 1,
            accessRequests: [req, ...prev.accessRequests],
            sysLogs: [log, ...prev.sysLogs],
          };
        });
        showToast(`SoD Violation BLOCKED: conflicts with ${conflictName}!`, 'danger');
        return { decision: 'BLOCKED_SOD' as const, conflictName };
      }

      if (conflictName && hasException) {
        commitState((prev) => {
          const req = {
            id: uid('req'),
            timestamp: new Date().toISOString(),
            userId: user.id,
            userName: user.displayName,
            bundleId: bundle.id,
            bundleName: bundle.name,
            justification: input.justification,
            decision: 'EXCEPTION_APPROVED' as const,
            sodConflictWith: conflictName,
            exceptionReason: input.exceptionReason,
            compensatingControl: input.compensatingControl,
            expiryDate: input.expiryDate,
          };
          const log = makeLog({
            eventType: 'governance.sod.exception_approved',
            severity: 'WARN',
            outcome: 'ALLOW',
            actor: 'CISO / Risk Exception Board',
            target: `${user.displayName} -> ${bundle.name}`,
            displayMessage: `Time-bound SoD Exception approved until ${input.expiryDate} with compensating control`,
            clientIp: '10.24.0.8',
            payload: {
              conflictWith: conflictName,
              compensatingControl: input.compensatingControl,
              expiryDate: input.expiryDate,
            },
          });
          return {
            ...prev,
            accessRequests: [req, ...prev.accessRequests],
            sysLogs: [log, ...prev.sysLogs],
          };
        });
        showToast('Time-bound SoD exception approved with compensating control.', 'warn');
        return { decision: 'EXCEPTION_APPROVED' as const, conflictName };
      }

      commitState((prev) => {
        const req = {
          id: uid('req'),
          timestamp: new Date().toISOString(),
          userId: user.id,
          userName: user.displayName,
          bundleId: bundle.id,
          bundleName: bundle.name,
          justification: input.justification,
          decision: 'APPROVED' as const,
        };
        const log = makeLog({
          eventType: 'governance.access_request.approved',
          severity: 'INFO',
          outcome: 'ALLOW',
          actor: 'OIG Approval Engine',
          target: `${user.displayName} -> ${bundle.name}`,
          displayMessage: `Approved entitlement ${bundle.name} for ${user.displayName} (zero SoD conflicts)`,
          clientIp: '10.24.0.8',
          payload: { userId: user.id, bundleId: bundle.id },
        });
        return {
          ...prev,
          accessRequests: [req, ...prev.accessRequests],
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('Access request approved with no SoD conflicts.', 'success');
      return { decision: 'APPROVED' as const };
    },
    [state.users, state.entitlements, commitState, showToast]
  );

  const reviewUarItem = useCallback(
    (itemId: string, decision: UarDecision, note?: string) => {
      commitState((prev) => {
        const target = prev.uarItems.find((i) => i.id === itemId);
        if (!target) return prev;
        const now = new Date().toISOString();
        const uarItems = prev.uarItems.map((i) =>
          i.id === itemId ? { ...i, decision, reviewerNote: note, reviewedAt: now } : i
        );

        const users =
          decision === 'REVOKED'
            ? prev.users.map((u) => {
                if (u.id !== target.userId) return u;
                const remaining = u.appAssignments.filter((a) => a.entitlement !== target.entitlement);
                return {
                  ...u,
                  appAssignments: remaining,
                  orphaned: remaining.length === 0 ? false : u.orphaned,
                  status: u.orphaned && remaining.length === 0 ? ('DEPROVISIONED' as const) : u.status,
                };
              })
            : prev.users;

        const log = makeLog({
          eventType: `governance.uar.${decision.toLowerCase()}`,
          severity: decision === 'REVOKED' ? 'INFO' : decision === 'ESCALATED' ? 'WARN' : 'INFO',
          outcome: decision === 'REVOKED' ? 'SUCCESS' : decision === 'ESCALATED' ? 'CHALLENGE' : 'ALLOW',
          actor: 'SOX UAR Reviewer',
          target: `${target.userName} (${target.appName})`,
          displayMessage: `UAR Certification ${decision}: ${target.entitlement} for ${target.userName}`,
          clientIp: '10.24.0.19',
          payload: { uarId: itemId, decision, note: note || 'Quarterly certification action' },
        });

        return {
          ...prev,
          uarItems,
          users,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast(`UAR item marked as ${decision}.`, decision === 'REVOKED' ? 'success' : 'info');
    },
    [commitState, showToast]
  );

  const triggerThreatEvent = useCallback(
    (type: 'SESSION_HIJACK' | 'IMPOSSIBLE_TRAVEL' | 'EDR_COMPROMISE') => {
      commitState((prev) => {
        const targetUser = prev.users.find((u) => u.id === 'u-1') || prev.users[0];
        const meta = {
          SESSION_HIJACK: {
            source: 'Okta ThreatInsight (ASN-49505)',
            details: 'Session cookie replay detected from unrecognized residential proxy in Frankfurt while active in New York.',
            severity: 'CRITICAL' as const,
            score: 94,
          },
          IMPOSSIBLE_TRAVEL: {
            source: 'Okta Behavior Detection',
            details: 'Authentication attempted from Tokyo, JP 9 minutes after valid FIDO2 sign-in from New York, US (5,400+ mph).',
            severity: 'HIGH' as const,
            score: 86,
          },
          EDR_COMPROMISE: {
            source: 'CrowdStrike Falcon via SSF / CAEP',
            details: 'Shared Signals Framework stream reported high-severity LSASS credential dumping alert on managed endpoint.',
            severity: 'CRITICAL' as const,
            score: 98,
          },
        }[type];

        const threat = {
          id: uid('threat'),
          timestamp: new Date().toISOString(),
          type,
          userId: targetUser.id,
          userName: targetUser.displayName,
          source: meta.source,
          details: meta.details,
          severity: meta.severity,
          contained: false,
        };

        const users = prev.users.map((u) =>
          u.id === targetUser.id ? { ...u, riskLevel: 'CRITICAL' as const, riskScore: meta.score } : u
        );

        const log = makeLog({
          eventType: 'security.threat.detected',
          severity: 'ERROR',
          outcome: 'CHALLENGE',
          actor: meta.source,
          target: targetUser.displayName,
          displayMessage: `[${type}] ${meta.details}`,
          clientIp: type === 'SESSION_HIJACK' ? '185.199.108.153' : '203.0.113.42',
          payload: { threatType: type, userRiskScore: meta.score, ssfStandard: type === 'EDR_COMPROMISE' ? 'CAEP 1.0' : 'Okta ITP' },
        });

        return {
          ...prev,
          threatEvents: [threat, ...prev.threatEvents],
          users,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('High-severity identity threat detected! Execute Universal Logout.', 'danger');
    },
    [commitState, showToast]
  );

  const executeUniversalLogout = useCallback(
    (threatId?: string) => {
      commitState((prev) => {
        const now = new Date().toISOString();
        const threatEvents = prev.threatEvents.map((t) =>
          !threatId || t.id === threatId ? { ...t, contained: true, containedAt: now } : t
        );
        const users = prev.users.map((u) =>
          u.id === 'u-1'
            ? {
                ...u,
                riskLevel: 'LOW' as const,
                riskScore: 12,
                appAssignments: u.appAssignments.map((a) => ({ ...a, activeSession: false })),
              }
            : u
        );
        const log = makeLog({
          eventType: 'security.universal_logout.executed',
          severity: 'INFO',
          outcome: 'SUCCESS',
          actor: 'Okta ITP / Workflow Orchestrator',
          target: 'Elena Vance (All Sessions)',
          displayMessage: 'Universal Logout revoked active sessions across Okta, Core Banking, Wire/Payment Portal, and SAP Finance',
          clientIp: '10.24.0.1',
          payload: {
            appsRevoked: ['Okta IdP', 'Core Banking', 'Wire/Payment Portal', 'SAP Finance', 'AWS Production'],
            mttcSeconds: 1.4,
          },
        });
        return {
          ...prev,
          threatEvents,
          users,
          universalLogoutsExecuted: prev.universalLogoutsExecuted + 1,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('Universal Logout executed — all cross-app sessions terminated!', 'success');
    },
    [commitState, showToast]
  );

  const grantJitAccess = useCallback(
    (resourceId: string, userName: string, ticketRef: string, reason: string) => {
      commitState((prev) => {
        const resource = prev.privilegedResources.find((r) => r.id === resourceId);
        if (!resource) return prev;
        const now = Date.now();
        const expiresAt = now + resource.maxJitHours * 3600 * 1000;
        const privilegedResources = prev.privilegedResources.map((r) =>
          r.id === resourceId
            ? {
                ...r,
                standingAdmins: Math.max(0, r.standingAdmins - 1),
                activeGrant: {
                  id: uid('jit'),
                  userName,
                  ticketRef,
                  approver: 'CISO On-Call Lead',
                  grantedAt: now,
                  expiresAt,
                  reason,
                },
              }
            : r
        );
        const log = makeLog({
          eventType: 'opa.jit_access.granted',
          severity: 'INFO',
          outcome: 'ALLOW',
          actor: userName,
          target: resource.name,
          displayMessage: `JIT elevated access granted (${resource.maxJitHours}h auto-expiry) backed by ticket ${ticketRef}`,
          clientIp: '10.24.8.15',
          payload: { ticketRef, reason, autoExpiryHours: resource.maxJitHours },
        });
        return {
          ...prev,
          privilegedResources,
          jitRequestsApproved: prev.jitRequestsApproved + 1,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast(`JIT access granted for 2 hours (Ticket ${ticketRef}).`, 'success');
    },
    [commitState, showToast]
  );

  const revokeJitAccess = useCallback(
    (resourceId: string) => {
      commitState((prev) => {
        const resource = prev.privilegedResources.find((r) => r.id === resourceId);
        if (!resource || !resource.activeGrant) return prev;
        const privilegedResources = prev.privilegedResources.map((r) =>
          r.id === resourceId ? { ...r, activeGrant: undefined } : r
        );
        const log = makeLog({
          eventType: 'opa.jit_access.revoked',
          severity: 'INFO',
          outcome: 'SUCCESS',
          actor: 'OPA Vault Controller',
          target: resource.name,
          displayMessage: `JIT session manually revoked early for ${resource.activeGrant.userName}`,
          clientIp: '10.24.8.15',
          payload: { ticketRef: resource.activeGrant.ticketRef },
        });
        return {
          ...prev,
          privilegedResources,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('JIT privileged session revoked immediately.', 'info');
    },
    [commitState, showToast]
  );

  const onboardAiAgent = useCallback(
    (agentId: string, ownerEmail: string) => {
      commitState((prev) => {
        const agent = prev.aiAgents.find((a) => a.id === agentId);
        if (!agent) return prev;
        const aiAgents = prev.aiAgents.map((a) =>
          a.id === agentId
            ? {
                ...a,
                managed: true,
                humanOwner: ownerEmail,
                authMethod: 'Agent SSO (Short-Lived OIDC Token)' as const,
                status: 'ACTIVE' as const,
              }
            : a
        );
        const log = makeLog({
          eventType: 'security.ai_agent.onboarded',
          severity: 'INFO',
          outcome: 'REMEDIATED',
          actor: ownerEmail,
          target: agent.name,
          displayMessage: `Onboarded Shadow AI Agent with Verified Human Owner (${ownerEmail}) & rotated static key to short-lived Agent SSO OIDC tokens`,
          clientIp: '10.30.14.92',
          payload: { agentId, humanOwner: ownerEmail, previousAuth: 'Static API Key', newAuth: 'OIDC Ephemeral Token (15m TTL)' },
        });
        return {
          ...prev,
          aiAgents,
          shadowAgentsGoverned: prev.shadowAgentsGoverned + 1,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('AI Agent onboarded with Verified Human Owner & Agent SSO!', 'success');
    },
    [commitState, showToast]
  );

  const killSwitchAiAgent = useCallback(
    (agentId: string) => {
      commitState((prev) => {
        const agent = prev.aiAgents.find((a) => a.id === agentId);
        if (!agent) return prev;
        const aiAgents = prev.aiAgents.map((a) =>
          a.id === agentId ? { ...a, status: 'REVOKED_KILL_SWITCH' as const, requestsPerHour: 0 } : a
        );
        const log = makeLog({
          eventType: 'security.ai_agent.kill_switch',
          severity: 'ERROR',
          outcome: 'DENY',
          actor: 'Agent Gateway Operator',
          target: agent.name,
          displayMessage: `KILL-SWITCH activated on ${agent.name} — runtime tokens & API access immediately terminated`,
          clientIp: '10.30.14.1',
          payload: { agentId, action: 'IMMEDIATE_RUNTIME_REVOCATION' },
        });
        return {
          ...prev,
          aiAgents,
          shadowAgentsGoverned: prev.shadowAgentsGoverned + 1,
          sysLogs: [log, ...prev.sysLogs],
        };
      });
      showToast('Agent Gateway kill-switch activated! Runtime access revoked.', 'danger');
    },
    [commitState, showToast]
  );

  const answerQuiz = useCallback(
    (questionId: string, optionIndex: number) => {
      commitState((prev) => ({
        ...prev,
        quizAnswers: { ...prev.quizAnswers, [questionId]: optionIndex },
      }));
    },
    [commitState]
  );

  const kris = useMemo<KRISummary>(() => {
    const activeHumans = state.users.filter((u) => u.status === 'ACTIVE' && u.userType !== 'Service / Non-Human');
    const fidoCount = activeHumans.filter((u) => u.mfaMethod === 'FIDO2 / FastPass').length;
    const phishingResistantMfaPct = activeHumans.length ? Math.round((fidoCount / activeHumans.length) * 100) : 100;

    const orphanedCount = state.users.filter((u) => u.orphaned && u.status === 'ACTIVE').length;
    const leaverTotal = Math.max(1, orphanedCount + state.users.filter((u) => u.status === 'DEPROVISIONED').length);
    const leaverCompliant = state.users.filter((u) => u.status === 'DEPROVISIONED' && u.deprovisionedWithinSla).length;
    const leaverSlaPct = Math.round(((leaverCompliant + 8) / (leaverTotal + 8)) * 100);

    const standingTotal = state.privilegedResources.reduce((acc, r) => acc + r.standingAdmins, 0);
    const jitTotal = state.privilegedResources.filter((r) => r.activeGrant).length + state.jitRequestsApproved;
    const jitRatioPct = Math.min(100, Math.round(((jitTotal + 4) / Math.max(1, standingTotal + jitTotal + 4)) * 100));

    const openSodViolations = state.accessRequests.filter((r) => r.decision === 'BLOCKED_SOD').length > 0 ? 1 : 2 - Math.min(2, state.configDrifts.filter((d) => d.remediated).length);
    const overdueReviews = state.uarItems.filter((i) => i.decision === 'PENDING').length;
    const activeDrifts = state.configDrifts.filter((d) => !d.remediated).length;

    return {
      phishingResistantMfaPct,
      leaverSlaPct: orphanedCount === 0 ? 100 : leaverSlaPct,
      orphanedCount,
      jitRatioPct,
      openSodViolations: Math.max(0, openSodViolations),
      overdueReviews,
      activeDrifts,
    };
  }, [state]);

  const maxXp = useMemo(() => MASTERY_LABS.reduce((sum, lab) => sum + lab.xp, 0), []);
  const xp = useMemo(
    () =>
      MASTERY_LABS.filter((lab) => state.completedLabs.includes(lab.id)).reduce(
        (sum, lab) => sum + lab.xp,
        0
      ),
    [state.completedLabs]
  );
  const masteryRank = useMemo(() => getMasteryRank(xp), [xp]);

  return (
    <TenantStateContext.Provider
      value={{
        state,
        activeModule,
        setActiveModule,
        theme,
        toggleTheme,
        explainMode,
        setExplainMode,
        kris,
        xp,
        maxXp,
        masteryRank,
        toast,
        showToast,
        resetTenant,
        remediateDrift,
        triggerJoinerTreasury,
        triggerMoverDevToWire,
        deprovisionUser,
        recordZeroTrustEval,
        submitAccessRequest,
        reviewUarItem,
        triggerThreatEvent,
        executeUniversalLogout,
        grantJitAccess,
        revokeJitAccess,
        onboardAiAgent,
        killSwitchAiAgent,
        answerQuiz,
        addSysLog,
      }}
    >
      {children}
    </TenantStateContext.Provider>
  );
};

export const useTenant = () => {
  const ctx = useContext(TenantStateContext);
  if (!ctx) throw new Error('useTenant must be used inside TenantStateProvider');
  return ctx;
};
