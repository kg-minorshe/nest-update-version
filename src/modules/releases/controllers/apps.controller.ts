import type { CreateAppBody } from '../../../types/app';
import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppsService } from '../services/apps.service';

@Controller('apps')
export class AppsController {
  constructor(private readonly service: AppsService) {}
  @Get()
  findAll() {
    return this.service.findAll();
  }
  @Post()
  create(@Body() body: CreateAppBody) {
    return this.service.create(body);
  }
}
