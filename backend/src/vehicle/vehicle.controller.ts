import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { createdLocation } from '../http/location';
import { ParseIdPipe } from '../http/parse-id.pipe';
import { RequestBody } from '../validation/request-body';
import { VehicleRequest } from './vehicle-request';
import { VehicleResponse } from './vehicle-response';
import { VehicleService } from './vehicle.service';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get()
  findAll(): Promise<VehicleResponse[]> {
    return this.vehicleService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseIdPipe) id: number): Promise<VehicleResponse> {
    return this.vehicleService.findById(id);
  }

  @Post()
  async create(
    @RequestBody() request: VehicleRequest,
    @Req() httpRequest: Request,
    @Res({ passthrough: true }) httpResponse: Response,
  ): Promise<VehicleResponse> {
    const response = await this.vehicleService.create(request);
    httpResponse.location(createdLocation(httpRequest, response.id));
    return response;
  }

  @Put(':id')
  update(
    @Param('id', ParseIdPipe) id: number,
    @RequestBody() request: VehicleRequest,
  ): Promise<VehicleResponse> {
    return this.vehicleService.update(id, request);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.vehicleService.delete(id);
  }
}
