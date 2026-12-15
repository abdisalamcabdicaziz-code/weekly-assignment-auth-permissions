import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { sanitizeUser, User } from '../src/users/user.entity';

export const REFRESH_COOKIE_NAME = 'refresh_token';
const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  private users: User[] = [];

  constructor(private readonly jwtService: JwtService) {}

  private hashValue(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }

  private async issueTokens(user: User) {
    const payload = { sub: user.id, email: user.email };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
      expiresIn: '15m',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
      expiresIn: '7d',
    });

    user.refreshTokenHash = this.hashValue(refreshToken);

    return {
      accessToken,
      refreshToken,
      accessExpiresAt: new Date(Date.now() + FIFTEEN_MIN_MS),
      refreshExpiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
    };
  }

  async register(email: string, password: string, name?: string) {
    const existing = this.users.find((u) => u.email === email);
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }

    const user: User = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: this.hashValue(password),
    };

    this.users.push(user);
    const tokens = await this.issueTokens(user);

    return {
      user: sanitizeUser(user),
      ...tokens,
    };
  }

  async login(email: string, password: string) {
    const user = this.users.find((u) => u.email === email);
    if (!user || user.passwordHash !== this.hashValue(password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueTokens(user);
    return {
      user: sanitizeUser(user),
      ...tokens,
    };
  }

  async refresh(refreshToken?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    let payload: { sub: string; email: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = this.users.find((u) => u.id === payload.sub);
    if (!user || user.refreshTokenHash !== this.hashValue(refreshToken)) {
      throw new UnauthorizedException('Refresh token revoked or mismatched');
    }

    const tokens = await this.issueTokens(user);
    return {
      user: sanitizeUser(user),
      ...tokens,
    };
  }

  async logout(userId: string) {
    const user = this.users.find((u) => u.id === userId);
    if (user) {
      user.refreshTokenHash = undefined;
    }
    return { loggedOut: true };
  }
}
