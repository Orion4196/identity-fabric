import React from 'react';
import { TenantStateProvider, useTenant } from './context/TenantStateContext';
import { AppShell } from './components/layout/AppShell';
import { ExecutivePostureModule } from './modules/executive/ExecutivePostureModule';
import { DirectoryJmlModule } from './modules/directory/DirectoryJmlModule';
import { SsoZeroTrustModule } from './modules/sso/SsoZeroTrustModule';
import { GovernanceSoxModule } from './modules/governance/GovernanceSoxModule';
import { ThreatProtectionModule } from './modules/threat/ThreatProtectionModule';
import { PrivilegedAiModule } from './modules/privileged/PrivilegedAiModule';
import { SysLogLabsModule } from './modules/syslog/SysLogLabsModule';

const ActiveModuleView: React.FC = () => {
  const { activeModule } = useTenant();

  switch (activeModule) {
    case 'executive':
      return <ExecutivePostureModule />;
    case 'directory':
      return <DirectoryJmlModule />;
    case 'sso':
      return <SsoZeroTrustModule />;
    case 'governance':
      return <GovernanceSoxModule />;
    case 'threat':
      return <ThreatProtectionModule />;
    case 'privileged':
      return <PrivilegedAiModule />;
    case 'syslog':
      return <SysLogLabsModule />;
    default:
      return <ExecutivePostureModule />;
  }
};

export function App() {
  return (
    <TenantStateProvider>
      <AppShell>
        <ActiveModuleView />
      </AppShell>
    </TenantStateProvider>
  );
}

export default App;
