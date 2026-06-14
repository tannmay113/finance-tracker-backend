import { buildApp } from '../../src/app.js';

describe('API Integration', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return health check', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.data.status).toBe('ok');
  });

  it('should reject protected routes without token', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/accounts',
    });
    expect(response.statusCode).toBe(401);
  });
});
