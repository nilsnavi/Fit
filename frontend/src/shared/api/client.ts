import axios from 'axios';
import { useSessionStore } from '../../entities/session/model/session.store';
import { ENV } from '../config/env';

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = useSessionStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const telegramInitData = useSessionStore.getState().telegramInitData;
  if (telegramInitData) {
    config.headers['X-Telegram-Init-Data'] = telegramInitData;
  }

  return config;
});
