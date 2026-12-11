/**
 * Migra las imágenes existentes en MinIO/S3 a WebP y actualiza las referencias en BD.
 *
 * Dentro del contenedor (prod), con las variables DB_* y S3_* ya definidas:
 *   docker compose exec server node dist/scripts/migrate-images-to-webp.js                  -> dry-run
 *   docker compose exec server node dist/scripts/migrate-images-to-webp.js --apply          -> convierte y actualiza BD
 *   docker compose exec server node dist/scripts/migrate-images-to-webp.js --apply --delete-old
 *
 * En local (dev): npm run migrate:webp [-- --apply]
 */
import { DataSource } from 'typeorm';
import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { toWebp } from '../common/image-convert';

const APPLY = process.argv.includes('--apply');
const DELETE_OLD = process.argv.includes('--delete-old');
const IMAGE_EXT = /\.(jpe?g|png|bmp|tiff?|heic|heif|avif)$/i;

interface Target {
  table: string;
  id: string;
  keyColumn?: string; // columna con la key de S3 (si existe)
  urlColumn: string; // columna con la URL
}

const TARGETS: Target[] = [
  { table: 'photos', id: 'id', keyColumn: 's3Key', urlColumn: 'url' },
  { table: 'armario_prendas', id: 'id', keyColumn: 's3Key', urlColumn: 'fotoUrl' },
  { table: 'products', id: 'id', urlColumn: 'imagenUrl' },
  { table: 'places', id: 'id', urlColumn: 'foto' },
  { table: 'events', id: 'id', urlColumn: 'foto' },
];

const env = (k: string, d?: string) => process.env[k] ?? d;

async function main() {
  const bucket = env('S3_BUCKET_NAME', 'okarea-catalog')!;
  const useSSL = env('S3_USE_SSL', 'false') === 'true';
  const s3 = new S3Client({
    endpoint: `${useSSL ? 'https' : 'http'}://${env('S3_ENDPOINT', 'localhost')}:${env('S3_PORT', '9000')}`,
    region: 'us-east-1',
    credentials: {
      accessKeyId: env('S3_ACCESS_KEY', 'okarea_minio_user')!,
      secretAccessKey: env('S3_SECRET_KEY', 'okarea_minio_pass')!,
    },
    forcePathStyle: true,
  });

  const ds = new DataSource({
    type: 'postgres',
    host: env('DB_HOST', 'localhost'),
    port: Number(env('DB_PORT', '5432')),
    username: env('DB_USER', 'okarea_dev'),
    password: env('DB_PASSWORD', 'okarea_dev_pass'),
    database: env('DB_NAME', 'okarea_dev_db'),
  });
  await ds.initialize();

  console.log(`Modo: ${APPLY ? 'APPLY' : 'DRY-RUN'}${APPLY && DELETE_OLD ? ' + delete-old' : ''}`);

  let converted = 0;
  let skipped = 0;
  let failed = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  // Evita reconvertir una misma key referenciada por varias filas
  const done = new Map<string, string>(); // oldKey -> newKey

  for (const t of TARGETS) {
    const cols = [`"${t.id}" AS id`, `"${t.urlColumn}" AS url`];
    if (t.keyColumn) cols.push(`"${t.keyColumn}" AS key`);
    let rows: { id: string; url: string | null; key?: string | null }[];
    try {
      rows = await ds.query(`SELECT ${cols.join(', ')} FROM "${t.table}"`);
    } catch (e) {
      console.warn(`[${t.table}] tabla no accesible, se omite: ${(e as Error).message}`);
      continue;
    }

    for (const row of rows) {
      const marker = `/${bucket}/`;
      const url = row.url ?? '';
      const key = row.key || (url.includes(marker) ? decodeURIComponent(url.split(marker)[1].split('?')[0]) : '');
      if (!key || !IMAGE_EXT.test(key)) {
        skipped++;
        continue;
      }

      const newKey = key.replace(IMAGE_EXT, '.webp');
      try {
        if (!done.has(key)) {
          const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
          const original = Buffer.from(await obj.Body!.transformToByteArray());
          const webp = await toWebp(original);
          bytesBefore += original.length;
          bytesAfter += webp.length;
          if (APPLY) {
            await s3.send(
              new PutObjectCommand({
                Bucket: bucket,
                Key: newKey,
                Body: webp,
                ContentType: 'image/webp',
                CacheControl: 'public, max-age=31536000, immutable',
              }),
            );
          }
          done.set(key, newKey);
        }

        const newUrl = url.includes(key) ? url.replace(key, newKey) : url;
        console.log(`[${t.table}] ${row.id}: ${key} -> ${newKey}`);

        if (APPLY) {
          const sets = [`"${t.urlColumn}" = $1`];
          const params: unknown[] = [newUrl];
          if (t.keyColumn) {
            sets.push(`"${t.keyColumn}" = $2`);
            params.push(newKey);
          }
          params.push(row.id);
          await ds.query(`UPDATE "${t.table}" SET ${sets.join(', ')} WHERE "${t.id}" = $${params.length}`, params);
        }
        converted++;
      } catch (e) {
        failed++;
        console.error(`[${t.table}] ${row.id}: FALLO ${key}: ${(e as Error).message}`);
      }
    }
  }

  // Borrado de originales solo cuando ya no queda ninguna referencia a ellos
  if (APPLY && DELETE_OLD) {
    for (const oldKey of done.keys()) {
      let stillUsed = false;
      for (const t of TARGETS) {
        const [r] = await ds.query(
          `SELECT 1 FROM "${t.table}" WHERE "${t.urlColumn}" LIKE $1 ${t.keyColumn ? `OR "${t.keyColumn}" = $2` : ''} LIMIT 1`,
          t.keyColumn ? [`%${oldKey}`, oldKey] : [`%${oldKey}`],
        );
        if (r) {
          stillUsed = true;
          break;
        }
      }
      if (!stillUsed) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: oldKey }));
    }
  }

  const mb = (n: number) => (n / 1024 / 1024).toFixed(2);
  console.log(
    `\nFilas convertidas: ${converted} | omitidas: ${skipped} | fallidas: ${failed}\n` +
      `Tamaño: ${mb(bytesBefore)} MB -> ${mb(bytesAfter)} MB (ahorro ${mb(bytesBefore - bytesAfter)} MB)`,
  );
  await ds.destroy();
  if (failed) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
