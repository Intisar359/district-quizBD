import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSession } from './entities/game-session.entity';
import { GameRound } from './entities/game-round.entity';
import { District } from '../districts/entities/district.entity';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { UserThrottlerGuard } from './user-throttler.guard';

@Module({
  imports: [TypeOrmModule.forFeature([GameSession, GameRound, District])],
  controllers: [GameController],
  providers: [GameService, UserThrottlerGuard],
})
export class GameModule {}