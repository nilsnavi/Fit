const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { Reflector } = require('@nestjs/core');
const { Test } = require('@nestjs/testing');
const { RecommendationsController } = require('../dist/src/recommendations/recommendations.controller');
const { RecommendationsService } = require('../dist/src/recommendations/recommendations.service');
const { JwtAuthGuard } = require('../dist/src/common/guards/jwt-auth.guard');

async function createApp() {
  const serviceMock = {
    forExerciseCalls: [],
    async forExercise(userId, exerciseId, targetReps) {
      this.forExerciseCalls.push({ userId, exerciseId, targetReps });
      return {
        recommendationType: 'keep',
        suggestedNextWeight: 80,
        explanation: 'mock',
      };
    },
  };

  const jwtAuthGuardMock = {
    canActivate(context) {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'user-1' };
      return true;
    },
  };

  const moduleRef = await Test.createTestingModule({
    controllers: [RecommendationsController],
    providers: [
      Reflector,
      {
        provide: RecommendationsService,
        useValue: serviceMock,
      },
    ],
  })
    .overrideGuard(JwtAuthGuard)
    .useValue(jwtAuthGuardMock)
    .compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, serviceMock };
}

test('GET /recommendations/exercise/:exerciseId/next returns recommendation and passes params', async () => {
  const { app, serviceMock } = await createApp();

  try {
    const response = await request(app.getHttpServer())
      .get('/recommendations/exercise/ex-1/next')
      .query({ targetReps: 8 })
      .expect(200);

    assert.equal(response.body.recommendationType, 'keep');
    assert.equal(response.body.suggestedNextWeight, 80);
    assert.equal(serviceMock.forExerciseCalls.length, 1);
    assert.deepEqual(serviceMock.forExerciseCalls[0], {
      userId: 'user-1',
      exerciseId: 'ex-1',
      targetReps: 8,
    });
  } finally {
    await app.close();
  }
});

test('GET /recommendations/exercise/:exerciseId keeps backward-compatible route', async () => {
  const { app, serviceMock } = await createApp();

  try {
    await request(app.getHttpServer()).get('/recommendations/exercise/ex-2').expect(200);

    assert.equal(serviceMock.forExerciseCalls.length, 1);
    assert.deepEqual(serviceMock.forExerciseCalls[0], {
      userId: 'user-1',
      exerciseId: 'ex-2',
      targetReps: undefined,
    });
  } finally {
    await app.close();
  }
});
