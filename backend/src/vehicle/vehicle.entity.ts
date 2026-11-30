import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

import { FuelType } from './fuel-type';

/** Table `vehicle`. The schema comes from the migrations in `src/database/migrations`. */
@Entity({ name: 'vehicle' })
@Unique('uq_vehicle_vin', ['vin'])
export class Vehicle {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 17 })
  vin!: string;

  @Column({ type: 'varchar', length: 50 })
  make!: string;

  @Column({ type: 'varchar', length: 50 })
  model!: string;

  @Column({ name: 'production_year', type: 'integer' })
  productionYear!: number;

  @Column({ name: 'fuel_type', type: 'varchar', length: 20 })
  fuelType!: FuelType;

  /** `YYYY-MM-DD`. */
  @Column({ name: 'planned_handover_date', type: 'date', nullable: true })
  plannedHandoverDate!: string | null;
}
