const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { ReleasesRepository } = require('../dist/modules/releases/repositories/releases.repository');
const { ReleasesDatabase } = require('../dist/modules/releases/repositories/releases.database');
const { AppsRepository } = require('../dist/modules/releases/repositories/apps.repository');
const { ReleasesService } = require('../dist/modules/releases/services/releases.service');
const { ReleasesModule } = require('../dist/modules/releases/releases.module');
const { NestFactory } = require('@nestjs/core');
const { FastifyAdapter } = require('@nestjs/platform-fastify');

test('latest releases, archival fallback and HTTP contract', async () => {
  const original = process.cwd();
  const directory = mkdtempSync(join(tmpdir(), 'releases-test-'));
  let repository;
  let database;
  let apps;
  let app;
  try {
    process.chdir(directory);
    database = new ReleasesDatabase();
    apps = new AppsRepository(database);
    repository = new ReleasesRepository(database, apps);
    const service = new ReleasesService(repository);
    service.create({ appId: 'ads365', platform: 'android', actualVersionName: '3.0', actualVersionCode: 30000, releaseDate: '2026-12-01' });
    const previousId = service.check('ads365', 'android', '0').id;
    assert.equal(apps.findAll().length, 1);
    const body = { appId: 'ads365', platform: 'android', actualVersionName: '2.8.0',
      actualVersionCode: 20800, minVersionCode: 19003, releaseDate: '2026-12-18', isMandatory: false };
    const latest = service.create(body);
    assert.equal(latest.isMandatory, true);
    assert.equal(service.check('ads365', 'android', '0').id, latest.id);
    assert.equal(service.check('ads365', 'android', '20800'), null);
    assert.equal(service.check('ads365', 'android', '19003').id, latest.id);
    assert.equal(service.check('ads365', 'android', '30000').id, latest.id);
    service.create({ ...body, platform: 'ios' });
    assert.equal(service.findAll().length, 3);
    service.update(latest.id, { isArchive: true });
    assert.equal(service.check('ads365', 'android', '0').id, previousId);
    assert.throws(() => service.update(previousId, { isArchive: true }), /последнюю активную/);
    assert.equal(service.findAll().length, 3);
    database.onModuleDestroy();
    database = new ReleasesDatabase();
    apps = new AppsRepository(database);
    repository = new ReleasesRepository(database, apps);
    assert.equal(repository.findAll().length, 3);
    database.onModuleDestroy();
    repository = undefined;
    app = await NestFactory.create(ReleasesModule, new FastifyAdapter(), { logger: false });
    await app.init();
    const fastify = app.getHttpAdapter().getInstance();
    await fastify.ready();
    const allReleases = await fastify.inject({ method: 'GET', url: '/releases' });
    assert.equal(allReleases.statusCode, 200);
    assert.equal(allReleases.json().length, 3);
    assert.ok(allReleases.json().some(item => item.id === latest.id && item.isArchive));
    for (const query of ['', '?app_id=ads365&platform=android', '?app_id=ads365&platform=web&current_version=1', '?app_id=ads365&platform=android&current_version=-1', '?app_id=ads365&platform=android&current_version=', '?app_id=ads365&platform=android&current_version=1.5']) {
      assert.equal((await fastify.inject({ method: 'GET', url: '/releases/check' + query })).statusCode, 400);
    }
    assert.equal((await fastify.inject({ method: 'DELETE', url: '/releases/' + latest.id })).statusCode, 404);
    assert.equal((await fastify.inject({ method: 'GET', url: '/releases/' + latest.id })).statusCode, 200);
    const response = await fastify.inject({ method: 'GET', url: '/releases/check?app_id=ads365&platform=android&current_version=19003' });
    assert.equal(response.statusCode, 200);
    assert.equal(response.json().id, previousId);
    for (const version of ['30000', '40000']) {
      const current = await fastify.inject({ method: 'GET', url: '/releases/check?app_id=ads365&platform=android&current_version=' + version });
      assert.equal(current.statusCode, 200);
      if (version === '30000') assert.equal(current.body, 'null');
      else assert.equal(current.json().id, previousId);
    }
    assert.equal((await fastify.inject({ method: 'GET', url: '/releases/check?app_id=unknown&platform=android&current_version=1' })).body, 'null');
    assert.equal((await fastify.inject({ method: 'POST', url: '/apps', payload: { app_id: 'new', name: 'New app' } })).statusCode, 201);
    assert.equal((await fastify.inject({ method: 'POST', url: '/apps', payload: { app_id: 'new', name: 'New app' } })).statusCode, 409);
    const duplicate = await fastify.inject({ method: 'POST', url: '/apps', payload: { app_id: ' new ', name: 'Changed name' } });
    assert.equal(duplicate.statusCode, 409);
    assert.equal(duplicate.json().message, 'Приложение уже существует');
    for (const payload of [{ app_id: 123, name: 'Name' }, { app_id: 'new', name: [] }, { app_id: ' ', name: 'Name' }]) {
      assert.equal((await fastify.inject({ method: 'POST', url: '/apps', payload })).statusCode, 400);
    }
    const savedApp = (await fastify.inject({ method: 'GET', url: '/apps' })).json().find(item => item.app_id === 'new');
    assert.equal(savedApp.name, 'New app');
    assert.equal((await fastify.inject({ method: 'POST', url: '/apps', payload: { name: 'Missing app id' } })).statusCode, 400);
    assert.equal((await fastify.inject({ method: 'GET', url: '/apps' })).json().length, 2);
    assert.equal((await fastify.inject({ method: 'GET', url: '/releases' })).json().length, 3);
    const duplicateRelease = await fastify.inject({ method: 'POST', url: '/releases', payload: { ...body, appId: 'ads365', actualVersionName: 'Different name', isArchive: true } });
    assert.equal(duplicateRelease.statusCode, 409);
    assert.equal(duplicateRelease.json().message, 'Релиз уже существует');
    const duplicatePatch = await fastify.inject({ method: 'PATCH', url: '/releases/' + latest.id, payload: { actualVersionCode: 30000 } });
    assert.equal(duplicatePatch.statusCode, 409);
    assert.equal((await fastify.inject({ method: 'GET', url: '/releases/' + latest.id })).json().actualVersionCode, 20800);
    assert.equal((await fastify.inject({ method: 'PATCH', url: '/releases/' + latest.id, payload: { description: 'Updated' } })).statusCode, 200);
    assert.equal((await fastify.inject({ method: 'PATCH', url: '/releases/' + latest.id, payload: [] })).statusCode, 400);
    assert.equal((await fastify.inject({ method: 'GET', url: '/releases' })).json().length, 3);
    assert.equal((await fastify.inject({ method: 'POST', url: '/releases', payload: { ...body, platform: 'web' } })).statusCode, 400);
    assert.equal((await fastify.inject({ method: 'PATCH', url: '/releases/' + previousId, payload: { isArchive: true } })).statusCode, 400);
    const created = await fastify.inject({ method: 'POST', url: '/releases',
      payload: { appId: 'json-app', platform: 'android', actualVersionName: '1.0', actualVersionCode: 100 } });
    assert.equal(created.statusCode, 201);
    assert.equal(created.json().isArchive, false);
    assert.equal(created.json().minVersionCode, null);
    assert.equal(created.json().description, '');
    const patched = await fastify.inject({ method: 'PATCH', url: '/releases/' + created.json().id,
      payload: { description: 'Changed', minVersionCode: 50 } });
    assert.equal(patched.statusCode, 200);
    assert.equal(patched.json().isMandatory, true);
    assert.equal(patched.json().actualVersionCode, 100);
    assert.equal((await fastify.inject({ method: 'POST', url: '/releases', payload: {} })).statusCode, 400);
  } finally {
    if (app) await app.close();
    if (repository) database.onModuleDestroy();
    process.chdir(original);
    rmSync(directory, { recursive: true, force: true });
  }
});






