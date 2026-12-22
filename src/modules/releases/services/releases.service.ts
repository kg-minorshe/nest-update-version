import type { CreateReleaseBody } from '../../../types/release';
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

  findAll() {
    return this.repository
      .findAll()
      .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  }

  check(appId?: string, platform?: string, currentVersion?: string) {
    if (
      !appId?.trim() ||
      (platform !== 'android' && platform !== 'ios') ||
      !currentVersion?.trim() ||
      Number(currentVersion) < 0 ||
      !Number.isSafeInteger(Number(currentVersion))
    ) {
      throw new BadRequestException(
        'Укажите app_id, platform (android или ios) и неотрицательный целочисленный current_version',
      );
    }
    const latest = this.repository.findLatest(appId.trim(), platform);
    if (!latest) return { needs_update: false, version: null };
    return {
      needs_update: latest.actualVersionCode !== Number(currentVersion),
      version: {
        ...latest,
        isMandatory:
          latest.isMandatory ||
          (latest.minVersionCode !== null &&
            Number(currentVersion) < latest.minVersionCode),
      },
    };
  }

  findOne(id: string) {
    const release = this.repository.findOne(id);
    if (!release) throw new NotFoundException('Версия не найдена');
    return release;
  }

  create(body: CreateReleaseBody) {
    if (!body?.appId || !body?.actualVersionName || !body?.actualVersionCode) {
      throw new BadRequestException(
        'Укажите appId, actualVersionName и actualVersionCode',
      );
    }
    if (body.platform !== 'android' && body.platform !== 'ios') {
      throw new BadRequestException('Платформа должна быть android или ios');
    }

    const data = {
      description: '',
      releaseDate: new Date().toISOString().slice(0, 10),
      isArchive: false,
      isMandatory: false,
      minVersionCode: null,
      downloadUrl: null,
      ...body,
      id: randomUUID(),
    };
    return this.repository.create(data);
  }

  update(id: string, body: Partial<CreateReleaseBody>) {
    const release = this.findOne(id);
    if (!body || Array.isArray(body)) {
      throw new BadRequestException(
        'Данные, необходимые для обновления ресурса не переданы в запрос',
      );
    }
    const data = { ...release, ...body, id };
    if (data.platform !== 'android' && data.platform !== 'ios') {
      throw new BadRequestException('Платформа должна быть android или ios');
    }
    if (
      !release.isArchive &&
      (data.isArchive ||
        data.appId !== release.appId ||
        data.platform !== release.platform)
    ) {
      if (
        !this.repository
          .findAll()
          .some(
            (item) =>
              item.id !== release.id &&
              item.appId === release.appId &&
              item.platform === release.platform &&
              !item.isArchive,
          )
      ) {
        throw new BadRequestException(
          'Нельзя убрать последнюю активную версию приложения для платформы',
        );
      }
    }
    return this.repository.update(id, data);
  }
}
