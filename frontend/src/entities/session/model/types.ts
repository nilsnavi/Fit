export interface SessionUser {
  id: string;
  telegramId: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  photoUrl: string | null;
}

export interface TelegramAuthResponse {
  accessToken: string;
  tokenType: 'Bearer' | string;
  user: SessionUser;
}
