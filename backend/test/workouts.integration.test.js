const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { Reflector } = require('@nestjs/core');
const { Test } = require('@nestjs/testing');
const { WorkoutsController } = require('../dist/src/workouts/workouts.controller');
const { WorkoutsService } = require('../dist/src/workouts/workouts.service');
const { JwtAuthGuard } = require('../dist/src/common/guards/jwt-auth.guard');

async function createApp() {
  const workoutsServiceMock = {
    createCalls: [],
    listCalls: [],
    finishCalls: [],
    create(userId, dto) {
      this.createCalls.push({ userId, dto });
      return { id: 'w-1', status: 'ACTIVE', ...dto };
    },
    list(userId) {
      this.listCalls.push(userId);
      return [{ id: 'w-1', status: 'ACTIVE' }];
    },
    finish(userId, id, dto) {
      this.finishCalls.push({ userId, id, dto });
      return { id, status: 'COMPLETED', ...dto };
    },
  };

  const jwtAuthGuardMock = {
    canActivate(context) {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'u-workout' };
      return true;
    },
  };

  const moduleRef = await Test.createTestingModule({
    controllers: [WorkoutsController],
    providers: [
      Reflector,
      {
        provide: WorkoutsService,
        useValue: workoutsServiceMock,
      },
    ],
  })
    .overrideGuard(JwtAuthGuard)
    .useValue(jwtAuthGuardMock)
    .compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, workoutsServiceMock };
}

test('POST /workouts creates workout for current user', async () => {
  const { app, workoutsServiceMock } = await createApp();

  try {
    const payload = { exerciseIds: ['ex-1', 'ex-2'], notes: 'Heavy day' };
    const response = await request(app.getHttpServer()).post('/workouts').send(payload).expect(201);

    assert.equal(response.body.id, 'w-1');
    assert.equal(workoutsServiceMock.createCalls.length, 1);
    assert.deepEqual(workoutsServiceMock.createCalls[0], {
      userId: 'u-workout',
      dto: payload,
    });
  } finally {
    await app.close();
  }
});

test('GET /workouts returns current user workouts', async () => {
  const { app, workoutsServiceMock } = await createApp();

  try {
    const response = await request(app.getHttpServer()).get('/workouts').expect(200);

    assert.equal(response.body.length, 1);
    assert.equal(workoutsServiceMock.listCalls.length, 1);
    assert.equal(workoutsServiceMock.listCalls[0], 'u-workout');
  } finally {
    await app.close();
  }
});

test('POST /workouts/:id/finish passes id and payload to service', async () => {
  const { app, workoutsServiceMock } = await createApp();

  try {
    const response = await request(app.getHttpServer())
      .post('/workouts/w-123/finish')
      .send({ duration: 55, notes: 'Completed' })
      .expect(201);

    assert.equal(response.body.status, 'COMPLETED');
    assert.equal(workoutsServiceMock.finishCalls.length, 1);
    assert.deepEqual(workoutsServiceMock.finishCalls[0], {
      userId: 'u-workout',
      id: 'w-123',
      dto: { duration: 55, notes: 'Completed' },
    });
  } finally {
    await app.close();
  }
});
