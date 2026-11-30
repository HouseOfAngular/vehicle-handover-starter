import { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { VehicleRepository } from '../src/vehicle/vehicle.repository';
import { createTestApp } from './test-app';

/** HTTP tests of `/api/vehicles` against the whole application and the seeded in-memory database. */

const PROBLEM_JSON = /^application\/problem\+json/;
const SEEDED_VIN = 'WVWZZZ1KZAW000001';
const VIN = 'WF0XXXGCDX0000004';
const VALID_BODY = {
  vin: VIN,
  make: 'Ford',
  model: 'Focus',
  productionYear: 2025,
  fuelType: 'PETROL',
  plannedHandoverDate: '2026-12-15',
};
const INVALID_BODY = {
  vin: 'TOO-SHORT',
  make: '',
  model: 'Golf',
  productionYear: new Date().getFullYear() + 2,
  fuelType: 'PETROL',
};

describe('/api/vehicles', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(() => app.close());

  const http = () => request(app.getHttpServer());

  async function expectVehicleCount(count: number): Promise<void> {
    const response = await http().get('/api/vehicles').expect(200);
    expect(response.body).toHaveLength(count);
  }

  it('GET returns vehicles', async () => {
    const response = await http().get('/api/vehicles').expect(200);

    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toEqual({
      id: 1,
      vin: SEEDED_VIN,
      make: 'Volkswagen',
      model: 'Golf',
      productionYear: 2025,
      fuelType: 'PETROL',
      plannedHandoverDate: '2026-12-15',
    });
  });

  it('GET /{id} returns vehicle', async () => {
    const response = await http().get('/api/vehicles/1').expect(200);

    expect(response.body.vin).toBe(SEEDED_VIN);
  });

  it('GET /{id} returns NotFound problem when vehicle does not exist', async () => {
    const response = await http()
      .get('/api/vehicles/99')
      .expect(404)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body).toEqual({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: 'Vehicle with id 99 not found',
      instance: '/api/vehicles/99',
    });
  });

  it('POST returns created vehicle', async () => {
    const response = await http().post('/api/vehicles').send(VALID_BODY).expect(201);

    expect(response.headers.location).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/api\/vehicles\/4$/);
    expect(response.body).toEqual({ id: 4, ...VALID_BODY });
  });

  it('POST returns BadRequest problem with field errors when request is invalid', async () => {
    const response = await http()
      .post('/api/vehicles')
      .send(INVALID_BODY)
      .expect(400)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(400);
    expect(response.body.detail).toBe('Validation failed');
    expect(response.body.errors).toEqual([
      { field: 'make', message: 'must not be blank' },
      { field: 'productionYear', message: 'must be between 1990 and next year' },
      { field: 'vin', message: 'must be 17 characters: digits and capital letters except I, O, Q' },
    ]);
    await expectVehicleCount(3);
  });

  it('POST returns English validation messages when Accept-Language is Polish', async () => {
    const response = await http()
      .post('/api/vehicles')
      .set('Accept-Language', 'pl')
      .send({ ...VALID_BODY, make: ' ' })
      .expect(400);

    expect(response.body.errors).toEqual([{ field: 'make', message: 'must not be blank' }]);
    await expectVehicleCount(3);
  });

  it('POST returns BadRequest problem with field error when fuel type is unknown', async () => {
    const response = await http()
      .post('/api/vehicles')
      .send({ ...VALID_BODY, fuelType: 'STEAM' })
      .expect(400)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.detail).toBe('Validation failed');
    expect(response.body.errors).toEqual([
      { field: 'fuelType', message: 'must be one of: PETROL, DIESEL, HYBRID, ELECTRIC' },
    ]);
    await expectVehicleCount(3);
  });

  it('POST returns BadRequest problem with field error when value has wrong type', async () => {
    const response = await http()
      .post('/api/vehicles')
      .send({ ...VALID_BODY, productionYear: 'last year' })
      .expect(400);

    expect(response.body.errors).toEqual([
      { field: 'productionYear', message: 'has an invalid value' },
    ]);
    await expectVehicleCount(3);
  });

  it('POST returns BadRequest problem when body is not JSON', async () => {
    const response = await http()
      .post('/api/vehicles')
      .set('Content-Type', 'application/json')
      .send('{ not json')
      .expect(400)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.detail).toBe('Validation failed');
    expect(response.body.errors).toEqual([
      { field: null, message: 'request body must be valid JSON' },
    ]);
    await expectVehicleCount(3);
  });

  it('POST returns Conflict problem when VIN already exists', async () => {
    const response = await http()
      .post('/api/vehicles')
      .send({ ...VALID_BODY, vin: SEEDED_VIN })
      .expect(409)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(409);
    expect(response.body.detail).toBe(`Vehicle with VIN ${SEEDED_VIN} already exists`);
  });

  it('POST returns Conflict problem when database constraint is violated', async () => {
    // A concurrent request saved the same VIN after the service checked it.
    jest.spyOn(app.get(VehicleRepository), 'existsByVin').mockResolvedValue(false);

    const response = await http()
      .post('/api/vehicles')
      .send({ ...VALID_BODY, vin: SEEDED_VIN })
      .expect(409)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(409);
    expect(response.body.detail).toBe('Request conflicts with existing data');
  });

  it('PUT /{id} returns updated vehicle', async () => {
    const response = await http().put('/api/vehicles/1').send(VALID_BODY).expect(200);

    expect(response.body).toEqual({ id: 1, ...VALID_BODY });
  });

  it('PUT /{id} returns NotFound problem when vehicle does not exist', async () => {
    const response = await http()
      .put('/api/vehicles/99')
      .send(VALID_BODY)
      .expect(404)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(404);
    expect(response.body.detail).toBe('Vehicle with id 99 not found');
  });

  it('PUT /{id} returns BadRequest problem with field errors when request is invalid', async () => {
    const response = await http()
      .put('/api/vehicles/1')
      .send(INVALID_BODY)
      .expect(400)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(400);
    expect(response.body.detail).toBe('Validation failed');
    expect(response.body.errors.map((error: { field: string }) => error.field)).toEqual([
      'make',
      'productionYear',
      'vin',
    ]);
    const unchanged = await http().get('/api/vehicles/1').expect(200);
    expect(unchanged.body.make).toBe('Volkswagen');
  });

  it('PUT /{id} returns Conflict problem when VIN already exists', async () => {
    const response = await http()
      .put('/api/vehicles/2')
      .send({ ...VALID_BODY, vin: SEEDED_VIN })
      .expect(409)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(409);
    expect(response.body.detail).toBe(`Vehicle with VIN ${SEEDED_VIN} already exists`);
  });

  it('DELETE /{id} returns NoContent', async () => {
    await http().delete('/api/vehicles/1').expect(204);

    await http().get('/api/vehicles/1').expect(404);
  });

  it('DELETE /{id} returns NotFound problem when vehicle does not exist', async () => {
    const response = await http()
      .delete('/api/vehicles/99')
      .expect(404)
      .expect('Content-Type', PROBLEM_JSON);

    expect(response.body.status).toBe(404);
    expect(response.body.detail).toBe('Vehicle with id 99 not found');
  });
});
