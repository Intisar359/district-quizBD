import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { GameRound } from './game-round.entity';

export type GameSessionStatus = 'active' | 'finished' | 'abandoned';

@Entity('game_sessions')
@Index(['status', 'totalMs'])
export class GameSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: GameSessionStatus;

  @Column({ type: 'int', default: 1 })
  currentRound: number;

  @Column({ type: 'int', default: 0 })
  correctCount: number;

  @Column({ type: 'int', default: 0 })
  penaltyMs: number;

  @Column({ type: 'int', nullable: true })
  totalMs: number | null;

  @Column({ type: 'timestamptz' })
  startedAt: Date;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @OneToMany(() => GameRound, (round) => round.session)
  rounds: GameRound[];
}