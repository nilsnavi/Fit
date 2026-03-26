import WebApp from '@twa-dev/sdk';
import { useSessionStore } from '../../../entities/session/model/session.store';

export function initTelegramWebApp() {
  try {
    WebApp.ready();
    WebApp.expand();

    const telegramUser = WebApp.initDataUnsafe?.user
      ? {
          id: WebApp.initDataUnsafe.user.id,
          first_name: WebApp.initDataUnsafe.user.first_name,
          last_name: WebApp.initDataUnsafe.user.last_name,
          username: WebApp.initDataUnsafe.user.username,
        }
      : null;

    useSessionStore.getState().setTelegramSession(WebApp.initData || null, telegramUser);
  } catch {
    // Keep app usable in a regular browser where Telegram WebApp context is absent.
    useSessionStore.getState().setTelegramSession(null, null);
  }
}
