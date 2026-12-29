import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('District Speed Quiz E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('completes register -> login -> start -> 10 answers -> leaderboard', async () => {
    const uniqueEmail = `e2e-${Date.now()}@example.com`;
    const password = 'testPassword123';

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'E2E Player', email: uniqueEmail, password })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password })
      .expect(200);

    const token: string = loginRes.body.access_token;
    expect(token).toBeTruthy();

    const startRes = await request(app.getHttpServer())
      .post('/api/game/sessions')
      .set('Authorization', `Bearer ${token}`)
      .expect(201);

    const sessionId: string = startRes.body.sessionId;
    expect(startRes.body.round).toBe(1);
    expect(startRes.body.totalRounds).toBe(10);

    let finalResult: { totalMs: number } | null = null;
    for (let round = 1; round <= 10; round++) {
      const ansRes = await request(app.getHttpServer())
        .post(`/api/game/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${token}`)
        .send({ round, districtId: 'd01' })
        .expect(200);

      if (round < 10) {
        expect(ansRes.body.next.round).toBe(round + 1);
      } else {
        finalResult = ansRes.body.result;
      }
    }

    expect(finalResult).not.toBeNull();
    expect(finalResult?.totalMs).toBeGreaterThan(0);

    const lbRes = await request(app.getHttpServer())
      .get('/api/leaderboard?limit=10')
      .expect(200);

    expect(Array.isArray(lbRes.body)).toBe(true);
    expect(lbRes.body.length).toBeGreaterThan(0);
  });
});