import type { CreateAppBody } from '../../../types/app';
import { Injectable, BadRequestException } from '@nestjs/common';
import { AppsRepository } from '../repositories/apps.repository';

@Injectable()
export class AppsService {
  constructor(private readonly repository: AppsRepository) {}
  findAll() {
    return this.repository.findAll();
  }
  create(body: CreateAppBody) {
    if (!body?.app_id?.trim() || !body?.name?.trim()) {
      throw new BadRequestException(
        'Поля app_id и name должны быть непустыми строками',
      );
    }
    return this.repository.create(body.app_id.trim(), body.name.trim());
  }
}
