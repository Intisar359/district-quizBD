import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { GameModule } from './game/game.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { HealthController } from './health.controller';

import { DistrictsModule } from './districts/districts.module';

// inside @Module({ imports: [...] })

function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  if (!config.JWT_SECRET || typeof config.JWT_SECRET !== 'string') {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }
  if (!config.DATABASE_URL || typeof config.DATABASE_URL !== 'string') {
    throw new Error('Missing required environment variable: DATABASE_URL');
  }
  return config;
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: false,
      extra: { max: 5 },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    AuthModule,
    GameModule,
    LeaderboardModule,


        AuthModule,
    DistrictsModule,
    GameModule,
    LeaderboardModule,

  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}