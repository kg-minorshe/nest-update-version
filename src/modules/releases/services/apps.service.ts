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
    return this.repository.create(body.app_id.trim(), body.name.trim(), body);
  }
  update(id: string, body: CreateAppBody) {
    if (
      !body?.app_id?.trim() ||
      !body?.name?.trim() ||
      (body.ios_store_url && typeof body.ios_store_url !== 'string') ||
      (body.android_store_url && typeof body.android_store_url !== 'string') ||
      (body.rustore_url && typeof body.rustore_url !== 'string')
    ) {
      throw new BadRequestException(
        'Поля app_id и name должны быть непустыми строками',
      );
    }
    const app = this.repository.findOne(id);
    if (!app) throw new NotFoundException('Приложение не найдено');
    try {
      return this.repository.update(id, {
        ...body,
        app_id: body.app_id.trim(),
        name: body.name.trim(),
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE')
        throw new BadRequestException('Приложение с таким app_id уже существует');
      throw error;
    }
  }
}
