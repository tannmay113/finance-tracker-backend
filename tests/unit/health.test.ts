import { buildApp } from '../../src/app.js';

describe('Health Check', () => {
  it('should return 200 on /health', async () => {
    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('ok');

    await app.close();
  });
});
