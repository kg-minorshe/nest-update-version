import type { CreateAppBody } from '../../../types/app';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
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
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: CreateAppBody) {
    return this.service.update(id, body);
  }
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
