import { NotBlank, NotNull, Pattern, Size } from '../validation/constraints';
import { JsonDate, JsonEnum, JsonInteger, JsonString } from '../validation/json-types';
import { FuelType } from './fuel-type';
import { ProductionYear } from './production-year.validator';

export class VehicleRequest {
  @JsonString()
  @NotBlank()
  @Pattern(/[A-HJ-NPR-Z0-9]{17}/, {
    message: 'must be 17 characters: digits and capital letters except I, O, Q',
  })
  vin!: string;

  @JsonString()
  @NotBlank()
  @Size({ max: 50 })
  make!: string;

  @JsonString()
  @NotBlank()
  @Size({ max: 50 })
  model!: string;

  @JsonInteger()
  @NotNull()
  @ProductionYear()
  productionYear!: number;

  @JsonEnum(FuelType)
  @NotNull()
  fuelType!: FuelType;

  /** `YYYY-MM-DD`, optional. */
  @JsonDate()
  plannedHandoverDate!: string | null;
}
