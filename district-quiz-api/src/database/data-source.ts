import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { District } from '../districts/entities/district.entity';
import { GameSession } from '../game/entities/game-session.entity';
import { GameRound } from '../game/entities/game-round.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  entities: [User, District, GameSession, GameRound],
  migrations: ['dist/database/migrations/*.js'],
  synchronize: false,
});