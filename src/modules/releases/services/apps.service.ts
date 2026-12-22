import type { CreateAppBody } from '../../../types/app';
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { AppsRepository } from '../repositories/apps.repository';

@Injectable()
export class AppsService {
  constructor(private readonly repository: AppsRepository) {}
  findAll() {
    return this.repository.findAll();
  }
  remove(id: string) {
    const app = this.repository.remove(id);
    if (!app) throw new NotFoundException('Приложение не найдено');
    return app;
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
