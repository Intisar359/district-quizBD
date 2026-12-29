import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthenticatedRequest } from '../auth/jwt-auth.guard';

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const authReq = req as unknown as Partial<AuthenticatedRequest>;
    if (authReq.user?.userId) {
      return `user:${authReq.user.userId}`;
    }
    return authReq.ip ?? 'unknown';
  }
}