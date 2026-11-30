import { FuelType } from './fuel-type';

export interface VehicleResponse {
  id: number;
  vin: string;
  make: string;
  model: string;
  productionYear: number;
  fuelType: FuelType;
  plannedHandoverDate: string | null;
}
