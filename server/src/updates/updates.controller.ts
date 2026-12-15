import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

// Solo se sirven los dos archivos que pide electron-updater; así no hay path traversal
const ALLOWED_FILE = /^(latest\.yml|Okarea-Windows-\d+\.\d+\.\d+-Setup\.exe)$/;

@Controller('updates/desktop')
@UseGuards(ApiKeyGuard)
export class UpdatesController {
  constructor(private readonly configService: ConfigService) {}

  @Get(':file')
  download(@Param('file') file: string, @Res() res: Response): void {
    if (!ALLOWED_FILE.test(file)) {
      throw new NotFoundException();
    }

    const root =
      this.configService.get<string>('UPDATES_DIR') || '/app/updates';
    if (file === 'latest.yml') {
      res.setHeader('Cache-Control', 'no-store');
    }

    res.sendFile(
      file,
      { root, cacheControl: file !== 'latest.yml' },
      (error) => {
        if (error && !res.headersSent) {
          res.status(404).json({ statusCode: 404, message: 'Not Found' });
        }
      },
    );
  }
}
