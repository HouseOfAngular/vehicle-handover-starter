import { VehicleRequest } from './vehicle-request';
import { VehicleResponse } from './vehicle-response';
import { Vehicle } from './vehicle.entity';

export function toEntity(request: VehicleRequest): Vehicle {
  const vehicle = new Vehicle();
  updateEntity(vehicle, request);
  return vehicle;
}

export function updateEntity(vehicle: Vehicle, request: VehicleRequest): void {
  vehicle.vin = request.vin;
  vehicle.make = request.make;
  vehicle.model = request.model;
  vehicle.productionYear = request.productionYear;
  vehicle.fuelType = request.fuelType;
  vehicle.plannedHandoverDate = request.plannedHandoverDate;
}

export function toResponse(vehicle: Vehicle): VehicleResponse {
  return {
    id: vehicle.id,
    vin: vehicle.vin,
    make: vehicle.make,
    model: vehicle.model,
    productionYear: vehicle.productionYear,
    fuelType: vehicle.fuelType,
    plannedHandoverDate: vehicle.plannedHandoverDate,
  };
}
