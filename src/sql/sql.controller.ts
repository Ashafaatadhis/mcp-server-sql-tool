import { Body, Controller, Post } from '@nestjs/common';
import { SqlService } from './sql.service';

@Controller('mcp/sql')
export class SqlController {
  constructor(private readonly sqlService: SqlService) {}

  @Post('validate')
  async validate(@Body() body: { telegram_id?: string; query?: string }) {
    const telegram_id = (body?.telegram_id ?? '').trim();
    const query = body?.query ?? '';
    if (!telegram_id) return { ok: false, error: 'telegram_id is required' };

    return this.sqlService.validate(telegram_id, query);
  }

  @Post('run')
  async run(@Body() body: { telegram_id?: string; query?: string }) {
    const telegram_id = (body?.telegram_id ?? '').trim();
    const query = body?.query ?? '';
    if (!telegram_id) return { ok: false, error: 'telegram_id is required' };

    return this.sqlService.run(telegram_id, query);
  }
}
