const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { Reflector } = require('@nestjs/core');
const { Test } = require('@nestjs/testing');
const { AuthController } = require('../dist/src/auth/auth.controller');
const { AuthService } = require('../dist/src/auth/auth.service');
const { JwtAuthGuard } = require('../dist/src/common/guards/jwt-auth.guard');

async function createApp() {
  const authServiceMock = {
    telegramCalls: [],
    meCalls: [],
    async telegramLogin(initData) {
      this.telegramCalls.push(initData);
      return {
        accessToken: 'jwt-token',
        tokenType: 'Bearer',
        user: { id: 'u-1' },
      };
    },
    me(user) {
      this.meCalls.push(user);
      return user;
    },
  };

  const jwtAuthGuardMock = {
    canActivate(context) {
      const req = context.switchToHttp().getRequest();
      req.user = { id: 'u-1' };
      return true;
    },
  };

  const moduleRef = await Test.createTestingModule({
    controllers: [AuthController],
    providers: [
      Reflector,
      {
        provide: AuthService,
        useValue: authServiceMock,
      },
    ],
  })
    .overrideGuard(JwtAuthGuard)
    .useValue(jwtAuthGuardMock)
    .compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, authServiceMock };
}

test('POST /auth/telegram delegates initData to AuthService', async () => {
  const { app, authServiceMock } = await createApp();

  try {
    const response = await request(app.getHttpServer())
      .post('/auth/telegram')
      .send({ initData: 'hash=abc&auth_date=123' })
      .expect(201);

    assert.equal(response.body.accessToken, 'jwt-token');
    assert.equal(authServiceMock.telegramCalls.length, 1);
    assert.equal(authServiceMock.telegramCalls[0], 'hash=abc&auth_date=123');
  } finally {
    await app.close();
  }
});

test('GET /auth/me returns current user from guard context', async () => {
  const { app, authServiceMock } = await createApp();

  try {
    const response = await request(app.getHttpServer()).get('/auth/me').expect(200);

    assert.equal(response.body.id, 'u-1');
    assert.equal(authServiceMock.meCalls.length, 1);
    assert.deepEqual(authServiceMock.meCalls[0], { id: 'u-1' });
  } finally {
    await app.close();
  }
});
