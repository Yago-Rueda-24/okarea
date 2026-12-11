import sharp from 'sharp';

const SKIP_MIMETYPES = new Set(['image/svg+xml', 'image/gif', 'image/webp']);

export const MAX_IMAGE_DIMENSION = 1600;
export const WEBP_QUALITY = 80;

export function isConvertibleImage(mimetype: string): boolean {
  return !!mimetype && mimetype.startsWith('image/') && !SKIP_MIMETYPES.has(mimetype);
}

/** Convierte un buffer de imagen a WebP (redimensiona a 1600px máx. y aplica orientación EXIF). */
export async function toWebp(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .rotate()
    .resize({
      width: MAX_IMAGE_DIMENSION,
      height: MAX_IMAGE_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
}
