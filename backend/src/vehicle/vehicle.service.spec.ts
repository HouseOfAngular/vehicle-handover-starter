import { ConflictException, NotFoundException } from '@nestjs/common';

import { FuelType } from './fuel-type';
import { VehicleRequest } from './vehicle-request';
import { Vehicle } from './vehicle.entity';
import { VehicleRepository } from './vehicle.repository';
import { VehicleService } from './vehicle.service';

const VIN = 'WVWZZZ1KZAW000001';
const OTHER_VIN = 'WAUZZZ8V5KA000002';

describe('VehicleService', () => {
  let vehicleRepository: jest.Mocked<VehicleRepository>;
  let vehicleService: VehicleService;

  beforeEach(() => {
    vehicleRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      existsByVin: jest.fn(),
      existsByVinAndIdNot: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<VehicleRepository>;
    vehicleService = new VehicleService(vehicleRepository);
  });

  it('findAll returns mapped vehicles', async () => {
    vehicleRepository.findAll.mockResolvedValue([vehicle(VIN), vehicle(OTHER_VIN)]);

    const responses = await vehicleService.findAll();

    expect(responses.map((response) => response.vin)).toEqual([VIN, OTHER_VIN]);
  });

  it('findById throws NotFound when vehicle does not exist', async () => {
    vehicleRepository.findById.mockResolvedValue(null);

    await expect(vehicleService.findById(99)).rejects.toStrictEqual(
      new NotFoundException('Vehicle with id 99 not found'),
    );
  });

  it('create saves vehicle', async () => {
    vehicleRepository.existsByVin.mockResolvedValue(false);
    vehicleRepository.save.mockImplementation(async (saved) => saved);

    const response = await vehicleService.create(request(VIN));

    expect(response.vin).toBe(VIN);
    expect(response.make).toBe('Volkswagen');
    expect(response.fuelType).toBe(FuelType.PETROL);
    expect(response.plannedHandoverDate).toBe('2026-12-15');
  });

  it('create throws Conflict when VIN already exists', async () => {
    vehicleRepository.existsByVin.mockResolvedValue(true);

    await expect(vehicleService.create(request(VIN))).rejects.toStrictEqual(
      new ConflictException(`Vehicle with VIN ${VIN} already exists`),
    );
    expect(vehicleRepository.save).not.toHaveBeenCalled();
  });

  it('update changes existing vehicle', async () => {
    const existing = vehicle(VIN);
    vehicleRepository.findById.mockResolvedValue(existing);
    vehicleRepository.existsByVinAndIdNot.mockResolvedValue(false);
    vehicleRepository.save.mockResolvedValue(existing);

    const response = await vehicleService.update(1, request(OTHER_VIN));

    expect(response.vin).toBe(OTHER_VIN);
    expect(existing.vin).toBe(OTHER_VIN);
    expect(vehicleRepository.existsByVinAndIdNot).toHaveBeenCalledWith(OTHER_VIN, 1);
    expect(vehicleRepository.save).toHaveBeenCalledWith(existing);
  });

  it('update throws Conflict when VIN belongs to another vehicle', async () => {
    vehicleRepository.findById.mockResolvedValue(vehicle(VIN));
    vehicleRepository.existsByVinAndIdNot.mockResolvedValue(true);

    await expect(vehicleService.update(1, request(OTHER_VIN))).rejects.toStrictEqual(
      new ConflictException(`Vehicle with VIN ${OTHER_VIN} already exists`),
    );
    expect(vehicleRepository.save).not.toHaveBeenCalled();
  });

  it('update throws NotFound when vehicle does not exist', async () => {
    vehicleRepository.findById.mockResolvedValue(null);

    await expect(vehicleService.update(99, request(VIN))).rejects.toStrictEqual(
      new NotFoundException('Vehicle with id 99 not found'),
    );
  });

  it('delete removes existing vehicle', async () => {
    const existing = vehicle(VIN);
    vehicleRepository.findById.mockResolvedValue(existing);

    await vehicleService.delete(1);

    expect(vehicleRepository.delete).toHaveBeenCalledWith(existing);
  });

  it('delete throws NotFound when vehicle does not exist', async () => {
    vehicleRepository.findById.mockResolvedValue(null);

    await expect(vehicleService.delete(99)).rejects.toStrictEqual(
      new NotFoundException('Vehicle with id 99 not found'),
    );
  });
});

function vehicle(vin: string): Vehicle {
  return Object.assign(new Vehicle(), {
    id: 1,
    vin,
    make: 'Volkswagen',
    model: 'Golf',
    productionYear: 2025,
    fuelType: FuelType.PETROL,
    plannedHandoverDate: '2026-12-15',
  });
}

function request(vin: string): VehicleRequest {
  return Object.assign(new VehicleRequest(), {
    vin,
    make: 'Volkswagen',
    model: 'Golf',
    productionYear: 2025,
    fuelType: FuelType.PETROL,
    plannedHandoverDate: '2026-12-15',
  });
}
