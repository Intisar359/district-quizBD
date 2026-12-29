import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { GameSession } from './game-session.entity';
import { District } from '../../districts/entities/district.entity';

@Entity('game_rounds')
@Unique(['sessionId', 'roundNo'])
export class GameRound {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sessionId: string;

  @ManyToOne(() => GameSession, (session) => session.rounds, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sessionId' })
  session: GameSession;

  @Column({ type: 'int' })
  roundNo: number;

  @Column({ type: 'varchar', length: 3 })
  districtId: string;

  @ManyToOne(() => District)
  @JoinColumn({ name: 'districtId' })
  district: District;

  @Column({ type: 'varchar', length: 3, nullable: true })
  chosenDistrictId: string | null;

  @Column({ type: 'boolean', nullable: true })
  isCorrect: boolean | null;

  @Column({ type: 'timestamptz', nullable: true })
  servedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  answeredAt: Date | null;
}