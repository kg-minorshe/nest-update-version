import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ReleasesRepository } from '../repositories/releases.repository';

@Injectable()
export class ReleasesService {
  constructor(private readonly repository: ReleasesRepository) {}

  findAll(appId?: string, platform?: string) {
    let releases = this.repository.findAll();
    if (appId) releases = releases.filter((item) => item.appId === appId);
    if (platform) {
      releases = releases.filter((item) => item.platform === platform);
    }
    return [...releases].sort((a, b) => b.versionCode - a.versionCode);
  }

  findOne(id: string) {
    const release = this.repository.findOne(id);
    if (!release) throw new NotFoundException('Версия не найдена');
    return release;
  }

  create(body: any) {
    this.validate(body);
    return this.repository.create({
      id: randomUUID(),
      appId: body.appId,
      platform: body.platform,
      versionName: body.versionName,
      versionCode: body.versionCode,
      description: body.description || '',
      releaseDate: body.releaseDate || new Date().toISOString().slice(0, 10),
      isMandatory: body.isMandatory || false,
      downloadUrl: body.downloadUrl || null,
    });
  }

  update(id: string, body: any) {
    const release = this.findOne(id);
    const data = { ...release, ...body, id };
    this.validate(data);
    return this.repository.update(id, data);
  }

  remove(id: string) {
    this.findOne(id);
    return this.repository.remove(id);
  }

  private validate(data: any) {
    if (!data?.appId || !data.versionName) {
      throw new BadRequestException('Укажите приложение и название версии');
    }
    if (data.platform !== 'android' && data.platform !== 'ios') {
      throw new BadRequestException('Платформа должна быть android или ios');
    }
    if (!Number.isInteger(data.versionCode) || data.versionCode < 1) {
      throw new BadRequestException(
        'Код версии должен быть целым положительным числом',
      );
    }
  }
}
