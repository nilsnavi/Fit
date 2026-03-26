import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async telegramLogin(initData: string) {
    const parsed = this.validateTelegramInitData(initData);
    const userPayloadRaw = parsed.get('user');

    if (!userPayloadRaw) {
      throw new UnauthorizedException('Telegram user payload not found');
    }

    const tgUser = this.parseTelegramUser(userPayloadRaw);

    const user = await this.usersService.upsertTelegramUser({
      telegramId: String(tgUser.id),
      username: tgUser.username,
      firstName: tgUser.first_name,
      lastName: tgUser.last_name,
      photoUrl: tgUser.photo_url,
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      telegramId: user.telegramId,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      user,
    };
  }

  me(user: AuthUser) {
    return user;
  }

  private validateTelegramInitData(initData: string) {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    if (!botToken) {
      throw new UnauthorizedException('TELEGRAM_BOT_TOKEN is not configured');
    }

    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) {
      throw new UnauthorizedException('Telegram hash is missing');
    }

    const authDateRaw = params.get('auth_date');
    if (!authDateRaw) {
      throw new UnauthorizedException('Telegram auth_date is missing');
    }
    this.assertAuthDate(authDateRaw);

    params.delete('hash');
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const expectedHash = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

    const expectedHashBuffer = Buffer.from(expectedHash, 'hex');
    const hashBuffer = Buffer.from(hash, 'hex');
    const isValidHash =
      expectedHashBuffer.length === hashBuffer.length &&
      crypto.timingSafeEqual(expectedHashBuffer, hashBuffer);

    if (!isValidHash) {
      throw new UnauthorizedException('Invalid Telegram signature');
    }

    return params;
  }

  private assertAuthDate(authDateRaw: string) {
    const authDate = Number(authDateRaw);
    if (!Number.isFinite(authDate)) {
      throw new UnauthorizedException('Invalid Telegram auth_date value');
    }

    const nowInSeconds = Math.floor(Date.now() / 1000);
    const ttlRaw = this.configService.get<string>('TELEGRAM_INIT_DATA_TTL_SEC');
    const ttlSeconds = ttlRaw ? Number(ttlRaw) : 86400;
    if (nowInSeconds - authDate > ttlSeconds) {
      throw new UnauthorizedException('Telegram initData has expired');
    }
  }

  private parseTelegramUser(rawUserPayload: string): {
    id: number;
    username?: string;
    first_name?: string;
    last_name?: string;
    photo_url?: string;
  } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawUserPayload);
    } catch {
      throw new UnauthorizedException('Telegram user payload is invalid JSON');
    }

    if (!parsed || typeof parsed !== 'object' || !('id' in parsed)) {
      throw new UnauthorizedException('Telegram user payload is malformed');
    }

    const user = parsed as {
      id: number;
      username?: string;
      first_name?: string;
      last_name?: string;
      photo_url?: string;
    };

    if (typeof user.id !== 'number' || !Number.isFinite(user.id)) {
      throw new UnauthorizedException('Telegram user id is invalid');
    }

    return user;
  }
}
