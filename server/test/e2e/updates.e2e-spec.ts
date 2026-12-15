import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { UpdatesModule } from '../../src/updates/updates.module';

describe('Actualizaciones de la app de escritorio (E2E)', () => {
  let app: INestApplication;
  const apiKey = 'clave-de-prueba';
  const dir = mkdtempSync(join(tmpdir(), 'okarea-updates-'));
  const url = '/api/v1/updates/desktop';

  beforeAll(async () => {
    writeFileSync(join(dir, 'latest.yml'), 'version: 9.9.9\n');
    writeFileSync(join(dir, 'secreto.txt'), 'no se debe servir');

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ ADMIN_API_KEY: apiKey, UPDATES_DIR: dir })],
        }),
        UpdatesModule,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it('rechaza la descarga sin API key', async () => {
    await request(app.getHttpServer()).get(`${url}/latest.yml`).expect(401);
  });

  it('sirve latest.yml sin caché con la API key', async () => {
    const res = await request(app.getHttpServer())
      .get(`${url}/latest.yml`)
      .set('x-api-key', apiKey)
      .expect(200);

    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('responde 404 a un instalador que no existe', async () => {
    await request(app.getHttpServer())
      .get(`${url}/Okarea-Windows-1.0.0-Setup.exe`)
      .set('x-api-key', apiKey)
      .expect(404);
  });

  it('no sirve otros archivos ni rutas fuera de la carpeta', async () => {
    for (const file of ['secreto.txt', '..%2Flatest.yml']) {
      await request(app.getHttpServer())
        .get(`${url}/${file}`)
        .set('x-api-key', apiKey)
        .expect(404);
    }
  });
});
