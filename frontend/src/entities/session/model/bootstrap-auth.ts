import { getMe, telegramLogin } from '../api/session.api';
import { useSessionStore } from './session.store';

export async function bootstrapSessionAuth() {
  const store = useSessionStore.getState();

  if (store.token) {
    store.setAuthState('loading');
    try {
      const profile = await getMe();
      useSessionStore.getState().setProfile(profile);
      useSessionStore.getState().setAuthState('authenticated');
    } catch {
      useSessionStore.getState().setToken(null);
      useSessionStore.getState().setProfile(null);
      useSessionStore.getState().setAuthState('failed', 'Сессия истекла. Выполните авторизацию заново.');
    }
    return;
  }

  if (!store.telegramInitData) {
    store.setAuthState('idle');
    return;
  }

  store.setAuthState('loading');
  try {
    const response = await telegramLogin(store.telegramInitData);
    useSessionStore.getState().setToken(response.accessToken);
    const profile = await getMe();
    useSessionStore.getState().setProfile(profile);
    useSessionStore.getState().setAuthState('authenticated');
  } catch {
    useSessionStore.getState().setAuthState('failed', 'Не удалось выполнить Telegram авторизацию.');
  }
}
