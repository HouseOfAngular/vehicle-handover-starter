import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { migrations } from './migrations';

/**
 * In-memory SQLite database. It is created on every start and its schema and seed data come only
 * from the migrations (`synchronize` stays off), which run before the application accepts requests.
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:',
      autoLoadEntities: true,
      synchronize: false,
      migrations,
      migrationsRun: true,
      // An in-memory database never becomes reachable later: fail at once instead of retrying.
      retryAttempts: 0,
    }),
  ],
})
export class DatabaseModule implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  /** Stops the start when the entities do not match the schema built by the migrations. */
  async onModuleInit(): Promise<void> {
    const { upQueries } = await this.dataSource.driver.createSchemaBuilder().log();
    if (upQueries.length > 0) {
      const changes = upQueries.map(({ query }) => `  ${query}`).join('\n');
      throw new Error(
        `Entities do not match the database schema. Add a migration with:\n${changes}`,
      );
    }
  }
}
