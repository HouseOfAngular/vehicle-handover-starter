import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class VehicleFuelType1764460920000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'vehicle',
      new TableColumn({ name: 'fuel_type', type: 'varchar', length: '20', isNullable: true }),
    );

    await queryRunner.query(
      `UPDATE vehicle SET fuel_type = 'PETROL' WHERE vin = 'WVWZZZ1KZAW000001'`,
    );
    await queryRunner.query(
      `UPDATE vehicle SET fuel_type = 'DIESEL' WHERE vin = 'WAUZZZ8V5KA000002'`,
    );
    await queryRunner.query(
      `UPDATE vehicle SET fuel_type = 'HYBRID' WHERE vin = 'TMBJJ7NE8L0000003'`,
    );

    await queryRunner.changeColumn(
      'vehicle',
      'fuel_type',
      new TableColumn({ name: 'fuel_type', type: 'varchar', length: '20', isNullable: false }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('vehicle', 'fuel_type');
  }
}
