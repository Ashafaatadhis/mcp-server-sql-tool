import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DRIZZLE_DB } from '../db/drizzle.provider';

import { validateSql } from './sql.guard';

type DrizzleCtx = { db: any; pool: any };

@Injectable()
export class SqlService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly ctx: DrizzleCtx,
    private readonly config: ConfigService,
  ) {}

  private schemaFromTelegramId(telegramId: string) {
    // Sama seperti DB function safe_schema_name: ambil digit saja
    const digits = telegramId.replace(/[^0-9]/g, '');
    if (!digits) throw new Error('telegram_id invalid');
    return `u_${digits}`;
  }

  async validate(telegram_id: string, query: string) {
    const res = validateSql(query);
    return res;
  }

  async run(telegram_id: string, query: string) {
    const validation = validateSql(query);
    if (!validation.ok) return { ok: false, error: validation.reason };

    const schema = this.schemaFromTelegramId(telegram_id);
    const timeoutMs =
      this.config.get<number>('SQL_STATEMENT_TIMEOUT_MS') ?? 2000;
    const maxLimit = this.config.get<number>('SQL_MAX_LIMIT') ?? 100;

    // Hard cap limit (kalau user belum pakai LIMIT)
    let q = validation.normalized;
    if (!/\blimit\b/i.test(q)) {
      q = `${q} LIMIT ${maxLimit}`;
    }

    const client = await this.ctx.pool.connect();
    try {
      console.log('[sql_run] BEGIN');
      await client.query('BEGIN');

      console.log('[sql_run] search_path:', schema);
      await client.query(`SET LOCAL search_path TO "${schema}", public`);

      console.log('[sql_run] statement_timeout:', timeoutMs);
      // sementara ubah jadi tanpa params (biar gak ada $1 sama sekali)
      await client.query(`SET LOCAL statement_timeout = ${timeoutMs}`);

      console.log('[sql_run] EXEC QUERY:', q);
      const startedAt = Date.now();
      const result = await client.query(q);
      const elapsedMs = Date.now() - startedAt;

      await client.query('COMMIT');
      console.log('[sql_run] COMMIT');

      return { ok: true, schema, elapsed_ms: elapsedMs, rows: result.rows };
    } catch (e: any) {
      console.error('[sql_run] ERROR:', e?.message);
      await client.query('ROLLBACK');
      return { ok: false, schema, error: e?.message ?? String(e) };
    } finally {
      client.release();
    }
  }
}
