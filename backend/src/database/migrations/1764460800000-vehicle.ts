import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Vehicle1764460800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'vehicle',
        columns: [
          {
            name: 'id',
            type: 'integer',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'vin', type: 'varchar', length: '17' },
          { name: 'make', type: 'varchar', length: '50' },
          { name: 'model', type: 'varchar', length: '50' },
          { name: 'production_year', type: 'integer' },
          { name: 'planned_handover_date', type: 'date', isNullable: true },
        ],
        uniques: [{ name: 'uq_vehicle_vin', columnNames: ['vin'] }],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('vehicle');
  }
}
