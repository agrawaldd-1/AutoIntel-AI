import request from 'supertest';
import app from '../src/app.js';

describe('AutoIntel AI Backend API', () => {
  test('GET /api/health and /api/health/live return 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('autointel-backend');

    const live = await request(app).get('/api/health/live');
    expect(live.statusCode).toBe(200);
    expect(live.body.status).toBe('live');

    const ready = await request(app).get('/api/health/ready');
    expect(ready.statusCode).toBe(503);
    expect(ready.body.status).toBe('not_ready');
  });

  test('POST /api/ml/recommend rejects min_budget > max_budget with 400', async () => {
    const res = await request(app).post('/api/ml/recommend').send({
      min_budget: 900000,
      max_budget: 400000,
    });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/ml/predict validates invalid payload with 400', async () => {
    const res = await request(app).post('/api/ml/predict').send({
      brand: 'Hyundai',
      vehicle_age: -5,
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Invalid vehicle specifications');
  });

  test('GET /api/history/valuations requires authentication', async () => {
    const res = await request(app).get('/api/history/valuations');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/register validates bad email with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
  });
});
