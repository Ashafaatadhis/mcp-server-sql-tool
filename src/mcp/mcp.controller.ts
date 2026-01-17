import { Body, Controller, Inject, Post } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DRIZZLE_DB } from '../db/drizzle.provider';

type DrizzleCtx = { db: any; pool: any };

@Controller('mcp')
export class McpController {
  constructor(@Inject(DRIZZLE_DB) private readonly ctx: DrizzleCtx) {}

  @Post('user/init')
  async userInit(@Body() body: { telegram_id?: string }) {
    const telegram_id = (body?.telegram_id ?? '').trim();
    if (!telegram_id) return { ok: false, error: 'telegram_id is required' };

    // Call function: SELECT public.user_init($1) AS user_init
    const rows = await this.ctx.db.execute(
      sql`SELECT public.user_init(${telegram_id}) AS user_init`,
    );

    // Bentuk result Drizzle execute() bisa beda tergantung driver,
    // tapi umumnya rows ada di .rows
    const payload = (rows as any)?.rows?.[0]?.user_init;

    return payload ?? { ok: false, error: 'unexpected response' };
  }
}
