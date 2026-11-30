import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DatabaseModule } from '../database/database.module';
import { FuelType } from './fuel-type';
import { Vehicle } from './vehicle.entity';
import { VehicleRepository } from './vehicle.repository';

const VIN = 'WF0XXXGCDX0000004';
const OTHER_VIN = 'WF0XXXGCDX0000005';

/** Runs against the real in-memory database, with the schema and seed data from the migrations. */
describe('VehicleRepository', () => {
  let vehicleRepository: VehicleRepository;
  let close: () => Promise<void>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule, TypeOrmModule.forFeature([Vehicle])],
      providers: [VehicleRepository],
    }).compile();
    await moduleRef.init();
    vehicleRepository = moduleRef.get(VehicleRepository);
    close = () => moduleRef.close();
  });

  afterEach(() => close());

  it('existsByVinAndIdNot finds VIN of another vehicle', async () => {
    const first = await vehicleRepository.save(
      vehicle(VIN, 'Focus', 2026, FuelType.ELECTRIC, null),
    );
    const second = await vehicleRepository.save(
      vehicle(OTHER_VIN, 'Puma', 2025, FuelType.HYBRID, null),
    );

    expect(await vehicleRepository.existsByVinAndIdNot(VIN, second.id)).toBe(true);
    expect(await vehicleRepository.existsByVinAndIdNot(VIN, first.id)).toBe(false);
    expect(await vehicleRepository.existsByVin('WF0XXXGCDX0000006')).toBe(false);
  });

  it('save stores vehicle that can be read back', async () => {
    const saved = await vehicleRepository.save(
      vehicle(VIN, 'Focus', 2026, FuelType.ELECTRIC, '2027-03-01'),
    );

    const found = await vehicleRepository.findById(saved.id);

    expect(found).not.toBe(saved);
    expect(found).toEqual({
      id: saved.id,
      vin: VIN,
      make: 'Ford',
      model: 'Focus',
      productionYear: 2026,
      fuelType: FuelType.ELECTRIC,
      plannedHandoverDate: '2027-03-01',
    });
    expect(await vehicleRepository.existsByVin(VIN)).toBe(true);
    expect(await vehicleRepository.existsByVinAndIdNot(VIN, saved.id)).toBe(false);
  });
});

function vehicle(
  vin: string,
  model: string,
  productionYear: number,
  fuelType: FuelType,
  plannedHandoverDate: string | null,
): Vehicle {
  return Object.assign(new Vehicle(), {
    vin,
    make: 'Ford',
    model,
    productionYear,
    fuelType,
    plannedHandoverDate,
  });
}
