export interface ProtocolStep {
  id: string;
  stepNumber: number;
  actorFrom: string;
  actorTo: string;
  label: string;
  description: string;
  artifactTitle: string;
  artifactType: 'xml' | 'json' | 'http';
  artifactContent: string;
}

export const SAML_SP_INITIATED_STEPS: ProtocolStep[] = [
  {
    id: 'saml-1',
    stepNumber: 1,
    actorFrom: 'User Browser',
    actorTo: 'Service Provider (Wire Portal)',
    label: 'Access Protected Resource',
    description: 'User navigates to https://wires.meridianbank.com. No valid SP session cookie is found.',
    artifactTitle: 'HTTP GET Request',
    artifactType: 'http',
    artifactContent: `GET /treasury/dashboard HTTP/1.1
Host: wires.meridianbank.com
Accept: text/html
User-Agent: Mozilla/5.0 (Managed Corp Endpoint; FastPass Ready)`,
  },
  {
    id: 'saml-2',
    stepNumber: 2,
    actorFrom: 'Service Provider (Wire Portal)',
    actorTo: 'Okta IdP (via Browser)',
    label: 'Redirect with SAML AuthnRequest',
    description: 'SP generates a signed AuthnRequest specifying the AssertionConsumerServiceURL (ACS) and redirects browser to Okta SSO.',
    artifactTitle: 'Decoded SAML 2.0 AuthnRequest (XML)',
    artifactType: 'xml',
    artifactContent: `<samlp:AuthnRequest
  xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
  ID="_a9f3e21b-7c4d-4f1a-8e20-1234567890ab"
  Version="2.0"
  IssueInstant="2026-12-22T13:45:00Z"
  Destination="https://meridianbank.okta.com/app/wireportal/sso/saml"
  AssertionConsumerServiceURL="https://wires.meridianbank.com/saml2/acs"
  ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">
    https://wires.meridianbank.com
  </saml:Issuer>
  <samlp:NameIDPolicy
    Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress"
    AllowCreate="true"/>
</samlp:AuthnRequest>`,
  },
  {
    id: 'saml-3',
    stepNumber: 3,
    actorFrom: 'Okta IdP',
    actorTo: 'User Browser',
    label: 'Evaluate Authentication & Device Assurance',
    description: 'Okta validates the user session, evaluates network zones, device disk encryption, and requires FIDO2 / FastPass phishing-resistant MFA.',
    artifactTitle: 'Okta Policy Evaluation Trace',
    artifactType: 'json',
    artifactContent: `{
  "policy": "Tier-1 SOX Treasury Sign-On Policy",
  "ruleMatched": "Managed Device + FIDO2 Hardware Key",
  "assuranceLevel": "AAL3 (Phishing-Resistant)",
  "devicePosture": { "managed": true, "diskEncrypted": true, "os": "macOS 15.2" },
  "outcome": "ALLOW"
}`,
  },
  {
    id: 'saml-4',
    stepNumber: 4,
    actorFrom: 'Okta IdP',
    actorTo: 'Service Provider (ACS URL)',
    label: 'HTTP POST Signed SAML Assertion',
    description: 'Okta signs the XML Assertion with its X.509 private key and posts it to the SP ACS URL. Any ACS mismatch triggers HTTP 403.',
    artifactTitle: 'Decoded SAML 2.0 Assertion (XML)',
    artifactType: 'xml',
    artifactContent: `<saml:Assertion
  xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
  ID="_f82c10ab-44de-49a1-9b12-9876543210fe"
  Version="2.0"
  IssueInstant="2026-12-22T13:45:08Z">
  <saml:Issuer>http://www.okta.com/exk9meridianbank</saml:Issuer>
  <saml:Subject>
    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">
      elena.vance@meridianbank.com
    </saml:NameID>
  </saml:Subject>
  <saml:Conditions NotBefore="2026-12-22T13:40:08Z" NotOnOrAfter="2026-12-22T13:50:08Z">
    <saml:AudienceRestriction>
      <saml:Audience>https://wires.meridianbank.com</saml:Audience>
    </saml:AudienceRestriction>
  </saml:Conditions>
  <saml:AttributeStatement>
    <saml:Attribute Name="groups">
      <saml:AttributeValue>GRP_TREASURY_OPS</saml:AttributeValue>
      <saml:AttributeValue>GRP_WIRE_APPROVERS</saml:AttributeValue>
    </saml:Attribute>
    <saml:Attribute Name="soxScoped">
      <saml:AttributeValue>true</saml:AttributeValue>
    </saml:Attribute>
  </saml:AttributeStatement>
</saml:Assertion>`,
  },
  {
    id: 'saml-5',
    stepNumber: 5,
    actorFrom: 'Service Provider (Wire Portal)',
    actorTo: 'User Browser',
    label: 'Verify Signature & Issue Session',
    description: 'SP verifies XML signature against Okta Metadata cert, checks Audience & NotOnOrAfter timestamps, and issues a 15-minute HTTP-Only session cookie.',
    artifactTitle: 'HTTP 200 Session Established',
    artifactType: 'http',
    artifactContent: `HTTP/1.1 302 Found
Location: /treasury/dashboard
Set-Cookie: JSESSIONID=9f8a7b6c; Secure; HttpOnly; SameSite=Strict; Max-Age=900
X-IAM-Assurance: FIDO2-AAL3`,
  },
];

export const SAML_IDP_INITIATED_STEPS: ProtocolStep[] = [
  {
    id: 'idp-1',
    stepNumber: 1,
    actorFrom: 'User Browser',
    actorTo: 'Okta Dashboard',
    label: 'Click App Chiclet in Okta Portal',
    description: 'User authenticates to Okta first and clicks the "SAP Finance" tile. No AuthnRequest is sent by the SP (higher CSRF replay risk if RelayState is unvalidated).',
    artifactTitle: 'IdP-Initiated Trigger',
    artifactType: 'http',
    artifactContent: `GET /home/sapfinance_prod/0oa7x8y9z0/aln123 HTTP/1.1
Host: meridianbank.okta.com
Cookie: sid=okta_active_session_token`,
  },
  {
    id: 'idp-2',
    stepNumber: 2,
    actorFrom: 'Okta IdP',
    actorTo: 'Service Provider (SAP ACS)',
    label: 'Unsolicited SAML Response POST',
    description: 'Okta immediately generates a signed SAML Assertion without InResponseTo attribute and posts it directly to the configured ACS URL.',
    artifactTitle: 'IdP-Initiated SAML Response Snippet',
    artifactType: 'xml',
    artifactContent: `<samlp:Response
  Destination="https://sap-prod.meridianbank.com/saml2/sp/acs"
  IssueInstant="2026-12-22T13:47:00Z">
  <!-- NOTE: No InResponseTo attribute in IdP-Initiated flow -->
  <saml:Assertion>
    <saml:Subject>
      <saml:NameID>priya.nair@meridianbank.com</saml:NameID>
    </saml:Subject>
    <saml:AttributeStatement>
      <saml:Attribute Name="sapRole">
        <saml:AttributeValue>TREASURY_REPORTER</saml:AttributeValue>
      </saml:Attribute>
    </saml:AttributeStatement>
  </saml:Assertion>
</samlp:Response>`,
  },
  {
    id: 'idp-3',
    stepNumber: 3,
    actorFrom: 'Service Provider (SAP)',
    actorTo: 'User Browser',
    label: 'Validate Cert & Establish Session',
    description: 'Banking best practice: prefer SP-Initiated SAML where possible, or enforce strict Replay Cache + short NotOnOrAfter windows (<= 5 min).',
    artifactTitle: 'Security Architect Note',
    artifactType: 'json',
    artifactContent: `{
  "flow": "IdP-Initiated SAML 2.0",
  "inResponseToPresent": false,
  "mitigation": "Short 5-min NotOnOrAfter + Assertion ID Replay Cache",
  "recommendation": "Migrate modern internal apps to OIDC Auth Code + PKCE"
}`,
  },
];

export const OIDC_PKCE_STEPS: ProtocolStep[] = [
  {
    id: 'oidc-1',
    stepNumber: 1,
    actorFrom: 'Client App (SPA / Mobile)',
    actorTo: 'Okta /authorize Endpoint',
    label: 'Generate PKCE Verifier & Challenge',
    description: 'Client creates a high-entropy random code_verifier and sends its SHA-256 hash (code_challenge) with S256 method.',
    artifactTitle: 'OIDC Authorization Request',
    artifactType: 'http',
    artifactContent: `GET /oauth2/aus_banking/v1/authorize?
  client_id=0oa_aws_prod_oidc&
  response_type=code&
  scope=openid%20profile%20email%20groups&
  redirect_uri=https://portal.meridianbank.com/callback&
  state=xyz987state&
  nonce=n-0S6_WzA2Mj&
  code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&
  code_challenge_method=S256 HTTP/1.1`,
  },
  {
    id: 'oidc-2',
    stepNumber: 2,
    actorFrom: 'Okta Authorization Server',
    actorTo: 'Client Callback',
    label: 'User Auth + Authorization Code',
    description: 'After FastPass / FIDO2 authentication, Okta redirects back with a short-lived, single-use authorization code.',
    artifactTitle: 'HTTP 302 Callback with Code',
    artifactType: 'http',
    artifactContent: `HTTP/1.1 302 Found
Location: https://portal.meridianbank.com/callback?
  code=SplxlOBeZQQYbYS6WxSbIA&
  state=xyz987state`,
  },
  {
    id: 'oidc-3',
    stepNumber: 3,
    actorFrom: 'Client App',
    actorTo: 'Okta /token Endpoint',
    label: 'Exchange Code + PKCE Verifier',
    description: 'Back-channel POST sends the authorization code plus raw code_verifier. Okta hashes it to prove the same client initiated the flow.',
    artifactTitle: 'Token Exchange POST Payload',
    artifactType: 'http',
    artifactContent: `POST /oauth2/aus_banking/v1/token HTTP/1.1
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
client_id=0oa_aws_prod_oidc&
code=SplxlOBeZQQYbYS6WxSbIA&
redirect_uri=https://portal.meridianbank.com/callback&
code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`,
  },
  {
    id: 'oidc-4',
    stepNumber: 4,
    actorFrom: 'Okta Authorization Server',
    actorTo: 'Client App',
    label: 'Issue Signed ID Token & Access Token (JWT)',
    description: 'Okta returns a RS256-signed OIDC ID Token (authentication) and short-lived OAuth 2.0 Access Token (API authorization).',
    artifactTitle: 'Decoded JWT Header & Claims (ID Token)',
    artifactType: 'json',
    artifactContent: `{
  "header": {
    "alg": "RS256",
    "kid": "meridian-bank-2026-q4-key",
    "typ": "JWT"
  },
  "payload": {
    "iss": "https://meridianbank.okta.com/oauth2/aus_banking",
    "sub": "00u1elenaVance8821",
    "aud": "0oa_aws_prod_oidc",
    "exp": 1798034400,
    "iat": 1798033500,
    "amr": ["pwd", "hwk", "mfa"],
    "email": "elena.vance@meridianbank.com",
    "groups": ["GRP_TREASURY_OPS", "GRP_WIRE_APPROVERS"],
    "banking_assurance": "FIDO2_HARDWARE_KEY"
  }
}`,
  },
];
