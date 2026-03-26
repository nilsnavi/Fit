import { PropsWithChildren } from 'react';
import { BottomNav } from '../navigation/BottomNav';
import { InstallPrompt, NetworkStatusBanner, UpdatePrompt } from '../pwa';

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>ФитТрекер Про</h1>
          <p>Telegram Mini App</p>
        </div>
      </header>
      <div className="stack pwa-banners">
        <NetworkStatusBanner />
        <InstallPrompt />
        <UpdatePrompt />
      </div>
      <main className="content">{children}</main>
      <BottomNav />
    </div>
  );
}
