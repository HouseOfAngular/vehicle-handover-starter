import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';

import { DatabaseModule } from './database/database.module';
import { ProblemDetailFilter } from './error/problem-detail.filter';
import { RequestBodyPipe } from './validation/request-body';
import { VehicleModule } from './vehicle/vehicle.module';

@Module({
  imports: [DatabaseModule, VehicleModule],
  providers: [
    { provide: APP_FILTER, useClass: ProblemDetailFilter },
    { provide: APP_PIPE, useClass: RequestBodyPipe },
  ],
})
export class AppModule {}
