import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt-auth.guard';

const BCRYPT_ROUNDS = 10;
const MAX_FAILED_LOGINS = 5;
const LOCK_DURATION_MS = 60_000;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ id: string; name: string; email: string }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.usersRepo.findOne({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = this.usersRepo.create({
      name: dto.name.trim(),
      email: normalizedEmail,
      passwordHash,
      failedLogins: 0,
      lockedUntil: null,
    });

    const saved = await this.usersRepo.save(user);
    return {
      id: saved.id,
      name: saved.name,
      email: saved.email,
    };
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.usersRepo.findOne({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      throw new HttpException(
        'Too many failed login attempts. Try again in 1 minute.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      const nextFailed = user.failedLogins + 1;
      user.failedLogins = nextFailed;

      if (nextFailed >= MAX_FAILED_LOGINS) {
        user.lockedUntil = new Date(now.getTime() + LOCK_DURATION_MS);
        user.failedLogins = 0;
        await this.usersRepo.save(user);
        throw new HttpException(
          'Too many failed login attempts. Try again in 1 minute.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      await this.usersRepo.save(user);
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.failedLogins !== 0 || user.lockedUntil !== null) {
      user.failedLogins = 0;
      user.lockedUntil = null;
      await this.usersRepo.save(user);
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
    };

    const access_token = await this.jwtService.signAsync(payload);
    return { access_token };
  }
}