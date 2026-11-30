import { MigrationInterface, QueryRunner } from 'typeorm';

export class VehicleSeed1764460860000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO vehicle (vin, make, model, production_year, planned_handover_date) VALUES
        ('WVWZZZ1KZAW000001', 'Volkswagen', 'Golf', 2025, '2026-12-15'),
        ('WAUZZZ8V5KA000002', 'Audi', 'A3', 2026, '2027-01-20'),
        ('TMBJJ7NE8L0000003', 'Skoda', 'Octavia', 2026, NULL)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM vehicle WHERE vin IN ('WVWZZZ1KZAW000001', 'WAUZZZ8V5KA000002', 'TMBJJ7NE8L0000003')`,
    );
  }
}
