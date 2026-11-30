import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

import { Vehicle } from './vehicle.entity';

@Injectable()
export class VehicleRepository {
  constructor(@InjectRepository(Vehicle) private readonly repository: Repository<Vehicle>) {}

  findAll(): Promise<Vehicle[]> {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  findById(id: number): Promise<Vehicle | null> {
    return this.repository.findOneBy({ id });
  }

  existsByVin(vin: string): Promise<boolean> {
    return this.repository.existsBy({ vin });
  }

  existsByVinAndIdNot(vin: string, id: number): Promise<boolean> {
    return this.repository.existsBy({ vin, id: Not(id) });
  }

  save(vehicle: Vehicle): Promise<Vehicle> {
    return this.repository.save(vehicle);
  }

  async delete(vehicle: Vehicle): Promise<void> {
    await this.repository.remove(vehicle);
  }
}
