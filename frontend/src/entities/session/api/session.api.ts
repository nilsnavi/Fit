import { apiClient } from '../../../shared/api/client';
import { ApiSuccessResponse, unwrapAxiosData } from '../../../shared/api/utils';
import { SessionUser, TelegramAuthResponse } from '../model/types';

export async function telegramLogin(initData: string): Promise<TelegramAuthResponse> {
  const response = await apiClient.post<ApiSuccessResponse<TelegramAuthResponse> | TelegramAuthResponse>(
    '/auth/telegram',
    { initData },
  );

  return unwrapAxiosData(response);
}

export async function getMe(): Promise<SessionUser> {
  const response = await apiClient.get<ApiSuccessResponse<SessionUser> | SessionUser>('/auth/me');
  return unwrapAxiosData(response);
}
