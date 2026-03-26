import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SessionUser } from './types';

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
}

interface SessionState {
  token: string | null;
  telegramInitData: string | null;
  telegramUser: TelegramUser | null;
  profile: SessionUser | null;
  authStatus: 'idle' | 'loading' | 'authenticated' | 'failed';
  authError: string | null;
  setToken: (token: string | null) => void;
  setProfile: (profile: SessionUser | null) => void;
  setAuthState: (authStatus: SessionState['authStatus'], authError?: string | null) => void;
  setTelegramSession: (initData: string | null, user: TelegramUser | null) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      telegramInitData: null,
      telegramUser: null,
      profile: null,
      authStatus: 'idle',
      authError: null,
      setToken: (token) =>
        set({
          token,
          authStatus: token ? 'authenticated' : 'idle',
          authError: null,
        }),
      setProfile: (profile) => set({ profile }),
      setAuthState: (authStatus, authError = null) => set({ authStatus, authError }),
      setTelegramSession: (telegramInitData, telegramUser) => set({ telegramInitData, telegramUser }),
      clearSession: () =>
        set({
          token: null,
          telegramInitData: null,
          telegramUser: null,
          profile: null,
          authStatus: 'idle',
          authError: null,
        }),
    }),
    {
      name: 'fittracker-session',
      partialize: (state) => ({
        token: state.token,
        telegramInitData: state.telegramInitData,
        telegramUser: state.telegramUser,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) {
          return;
        }

        if (state.token) {
          state.authStatus = 'authenticated';
          state.authError = null;
        }
      },
    },
  ),
);
