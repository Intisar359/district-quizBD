import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GameSession } from '../game/entities/game-session.entity';

export interface LeaderboardEntry {
  rank: number;
  name: string;
  totalMs: number;
  correctCount: number;
  finishedAt: string;
}

interface RawLeaderboardRow {
  name: string;
  totalMs: number;
  correctCount: number;
  finishedAt: Date | string;
}

@Injectable()
export class LeaderboardService {
  constructor(private readonly dataSource: DataSource) {}

  async getTop(limit = 10): Promise<LeaderboardEntry[]> {
    const rows: RawLeaderboardRow[] = await this.dataSource.query(
      `
      SELECT u.name, b."totalMs", b."correctCount", b."finishedAt"
      FROM (
        SELECT DISTINCT ON ("userId") *
        FROM game_sessions
        WHERE status = 'finished'
        ORDER BY "userId", "totalMs", "finishedAt"
      ) b
      JOIN users u ON u.id = b."userId"
      ORDER BY b."totalMs", b."finishedAt"
      LIMIT $1;
      `,
      [limit],
    );

    return rows.map((row, idx) => ({
      rank: idx + 1,
      name: row.name,
      totalMs: Number(row.totalMs),
      correctCount: Number(row.correctCount),
      finishedAt:
        row.finishedAt instanceof Date
          ? row.finishedAt.toISOString()
          : new Date(row.finishedAt).toISOString(),
    }));
  }

  async getMyBestRuns(
    userId: string,
    userName: string,
  ): Promise<LeaderboardEntry[]> {
    const sessions = await this.dataSource.getRepository(GameSession).find({
      where: { userId, status: 'finished' },
      order: { totalMs: 'ASC', finishedAt: 'ASC' },
      take: 10,
    });

    return sessions.map((s, idx) => ({
      rank: idx + 1,
      name: userName,
      totalMs: s.totalMs ?? 0,
      correctCount: s.correctCount,
      finishedAt: (s.finishedAt ?? s.startedAt).toISOString(),
    }));
  }
}