const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { Reflector } = require('@nestjs/core');
const { Test } = require('@nestjs/testing');
const { SetsController } = require('../dist/src/sets/sets.controller');
const { SetsService } = require('../dist/src/sets/sets.service');
const { JwtAuthGuard } = require('../dist/src/common/guards/jwt-auth.guard');

async function createApp() {
  const setsServiceMock = {
    createCalls: [],
    deleteCalls: [],
    create(userId, dto) {
      this.createCalls.push({ userId, dto });
      return { id: 'set-1', ...dto };
    },
    delete(userId, id) {
      this.deleteCalls.push({ userId, id });
      return { message: 'Set deleted successfully' };
    },
  };

  const jwtAuthGuardMock = {
    canActivate(context) {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'u-sets' };
      return true;
    },
  };

  const moduleRef = await Test.createTestingModule({
    controllers: [SetsController],
    providers: [
      Reflector,
      {
        provide: SetsService,
        useValue: setsServiceMock,
      },
    ],
  })
    .overrideGuard(JwtAuthGuard)
    .useValue(jwtAuthGuardMock)
    .compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, setsServiceMock };
}

test('POST /sets creates set in workout exercise', async () => {
  const { app, setsServiceMock } = await createApp();

  try {
    const payload = {
      workoutExerciseId: 'we-1',
      weight: 100,
      reps: 5,
      rpe: 8,
      restTimeSec: 120,
      notes: 'Top set',
    };
    const response = await request(app.getHttpServer()).post('/sets').send(payload).expect(201);

    assert.equal(response.body.id, 'set-1');
    assert.equal(setsServiceMock.createCalls.length, 1);
    assert.deepEqual(setsServiceMock.createCalls[0], {
      userId: 'u-sets',
      dto: payload,
    });
  } finally {
    await app.close();
  }
});

test('DELETE /sets/:id removes set for current user', async () => {
  const { app, setsServiceMock } = await createApp();

  try {
    await request(app.getHttpServer()).delete('/sets/set-123').expect(200);

    assert.equal(setsServiceMock.deleteCalls.length, 1);
    assert.deepEqual(setsServiceMock.deleteCalls[0], {
      userId: 'u-sets',
      id: 'set-123',
    });
  } finally {
    await app.close();
  }
});
