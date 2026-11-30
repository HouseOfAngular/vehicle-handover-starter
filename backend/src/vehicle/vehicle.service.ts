import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { VehicleRequest } from './vehicle-request';
import { VehicleResponse } from './vehicle-response';
import { Vehicle } from './vehicle.entity';
import * as VehicleMapper from './vehicle.mapper';
import { VehicleRepository } from './vehicle.repository';

@Injectable()
export class VehicleService {
  constructor(private readonly vehicleRepository: VehicleRepository) {}

  async findAll(): Promise<VehicleResponse[]> {
    const vehicles = await this.vehicleRepository.findAll();
    return vehicles.map(VehicleMapper.toResponse);
  }

  async findById(id: number): Promise<VehicleResponse> {
    return VehicleMapper.toResponse(await this.getVehicle(id));
  }

  async create(request: VehicleRequest): Promise<VehicleResponse> {
    if (await this.vehicleRepository.existsByVin(request.vin)) {
      throw vinAlreadyExists(request.vin);
    }
    const vehicle = await this.vehicleRepository.save(VehicleMapper.toEntity(request));
    return VehicleMapper.toResponse(vehicle);
  }

  async update(id: number, request: VehicleRequest): Promise<VehicleResponse> {
    const vehicle = await this.getVehicle(id);
    if (await this.vehicleRepository.existsByVinAndIdNot(request.vin, id)) {
      throw vinAlreadyExists(request.vin);
    }
    VehicleMapper.updateEntity(vehicle, request);
    return VehicleMapper.toResponse(await this.vehicleRepository.save(vehicle));
  }

  async delete(id: number): Promise<void> {
    await this.vehicleRepository.delete(await this.getVehicle(id));
  }

  private async getVehicle(id: number): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with id ${id} not found`);
    }
    return vehicle;
  }
}

function vinAlreadyExists(vin: string): ConflictException {
  return new ConflictException(`Vehicle with VIN ${vin} already exists`);
}
