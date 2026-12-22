export type ModuleId =
  | 'executive'
  | 'directory'
  | 'sso'
  | 'governance'
  | 'threat'
  | 'privileged'
  | 'syslog';

export type ThemeMode = 'light' | 'dark';

export type KRIStatus = 'green' | 'amber' | 'red';

export type BusinessUnit =
  | 'Retail Banking'
  | 'Treasury & Wire Ops'
  | 'Wealth Management'
  | 'Core Engineering';

export type UserType =
  | 'Employee'
  | 'Contractor'
  | 'Privileged Admin'
  | 'Service / Non-Human';

export type UserStatus = 'ACTIVE' | 'STAGED' | 'DEPROVISIONED' | 'SUSPENDED';

export type MfaMethod = 'FIDO2 / FastPass' | 'Okta Verify Push' | 'SMS / OTP' | 'None';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AppAssignment {
  appId: string;
  appName: string;
  entitlement: string;
  soxScoped: boolean;
  assignedAt: string;
  lastUsedDaysAgo: number;
  activeSession: boolean;
}

export interface DirectoryUser {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  title: string;
  businessUnit: BusinessUnit;
  userType: UserType;
  status: UserStatus;
  mfaMethod: MfaMethod;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  manager: string;
  location: string;
  groups: string[];
  appAssignments: AppAssignment[];
  orphaned?: boolean;
  dormantDays: number;
  terminatedAt?: string;
  deprovisionedWithinSla?: boolean;
}

export interface DownstreamApp {
  id: string;
  name: string;
  category: string;
  protocol: 'SAML 2.0' | 'OIDC / OAuth 2.0';
  soxScoped: boolean;
  scimEnabled: boolean;
  acsUrl: string;
  expectedAcsUrl: string;
  sessionTimeoutMinutes: number;
  mfaPolicy: 'Phishing-Resistant FIDO2' | 'Standard MFA' | 'Password-Only (Legacy)';
  activeUsers: number;
  configIssue?: string;
}

export interface GroupRule {
  id: string;
  name: string;
  expression: string;
  targetGroup: string;
  provisionedApps: string[];
  active: boolean;
  matchedCount?: number;
}

export interface ScimPayloadLog {
  id: string;
  timestamp: string;
  method: 'POST' | 'PATCH' | 'DELETE';
  endpoint: string;
  appName: string;
  userEmail: string;
  statusCode: number;
  payload: Record<string, unknown>;
}

export interface ConfigDriftItem {
  id: string;
  title: string;
  severity: 'HIGH' | 'CRITICAL' | 'MEDIUM';
  appId: string;
  appName: string;
  baseline: string;
  detectedValue: string;
  impact: string;
  remediated: boolean;
  remediatedAt?: string;
}

export interface EntitlementBundle {
  id: string;
  name: string;
  appId: string;
  appName: string;
  description: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  soxScoped: boolean;
  requiresApproval: boolean;
  toxicWith?: string[];
  toxicReason?: string;
}

export interface AccessRequest {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  bundleId: string;
  bundleName: string;
  justification: string;
  decision: 'APPROVED' | 'PENDING_EXCEPTION' | 'BLOCKED_SOD' | 'EXCEPTION_APPROVED';
  sodConflictWith?: string;
  exceptionReason?: string;
  compensatingControl?: string;
  expiryDate?: string;
}

export type UarDecision = 'PENDING' | 'APPROVED' | 'REVOKED' | 'ESCALATED';

export interface UarReviewItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userType: UserType;
  businessUnit: BusinessUnit;
  appName: string;
  entitlement: string;
  soxScoped: boolean;
  riskSignals: string[];
  riskLevel: RiskLevel;
  decision: UarDecision;
  reviewerNote?: string;
  reviewedAt?: string;
}

export interface ThreatEvent {
  id: string;
  timestamp: string;
  type: 'SESSION_HIJACK' | 'IMPOSSIBLE_TRAVEL' | 'EDR_COMPROMISE';
  userId: string;
  userName: string;
  source: string;
  details: string;
  severity: 'HIGH' | 'CRITICAL';
  contained: boolean;
  containedAt?: string;
}

export interface PrivilegedResource {
  id: string;
  name: string;
  environment: 'Production' | 'DR / Tier-0' | 'Finance Core';
  standingAdmins: number;
  maxJitHours: number;
  activeGrant?: {
    id: string;
    userName: string;
    ticketRef: string;
    approver: string;
    grantedAt: number; // timestamp ms
    expiresAt: number; // timestamp ms
    reason: string;
  };
}

export interface AiAgent {
  id: string;
  name: string;
  purpose: string;
  dataAccess: string[];
  managed: boolean;
  humanOwner: string | null;
  authMethod: 'Static API Key (Unsecured)' | 'Agent SSO (Short-Lived OIDC Token)';
  status: 'ACTIVE' | 'UNMANAGED_SHADOW' | 'REVOKED_KILL_SWITCH';
  lastActivity: string;
  requestsPerHour: number;
}

export interface SysLogEvent {
  id: string;
  published: string;
  eventType: string;
  severity: 'INFO' | 'WARN' | 'ERROR';
  outcome: 'SUCCESS' | 'DENY' | 'ALLOW' | 'CHALLENGE' | 'REMEDIATED';
  actor: string;
  target: string;
  displayMessage: string;
  clientIp: string;
  payload: Record<string, unknown>;
}

export interface MasteryLab {
  id: string;
  number: number;
  title: string;
  category: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Principal';
  xp: number;
  moduleId: ModuleId;
  scenario: string;
  objective: string;
  hint: string;
}

export interface GlossaryEntry {
  term: string;
  key: string;
  category: string;
  definition: string;
  bankingRiskImpact: string;
  interviewTalkingPoint: string;
}

export interface QuizQuestion {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  category: 'Root Cause Analysis' | 'Audit Response' | 'Executive KRI' | 'Zero-Trust Architecture';
  explanation: string;
}

export interface TenantState {
  users: DirectoryUser[];
  apps: DownstreamApp[];
  groupRules: GroupRule[];
  scimLogs: ScimPayloadLog[];
  configDrifts: ConfigDriftItem[];
  entitlements: EntitlementBundle[];
  accessRequests: AccessRequest[];
  uarItems: UarReviewItem[];
  threatEvents: ThreatEvent[];
  privilegedResources: PrivilegedResource[];
  aiAgents: AiAgent[];
  sysLogs: SysLogEvent[];
  completedLabs: string[];
  quizAnswers: Record<string, number>;
  zeroTrustEvaluations: number;
  sodBlockedCount: number;
  universalLogoutsExecuted: number;
  jitRequestsApproved: number;
  shadowAgentsGoverned: number;
  samlFixed: boolean;
  lastUpdated: string;
}
