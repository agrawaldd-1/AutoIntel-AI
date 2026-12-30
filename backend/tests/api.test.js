import request from 'supertest';
import app from '../src/app.js';

describe('AutoIntel AI Backend API', () => {
  test('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('autointel-backend');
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
