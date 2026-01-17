import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

export const DRIZZLE_DB = Symbol('DRIZZLE_DB');

export const DrizzleProvider = {
  provide: DRIZZLE_DB,
  inject: [ConfigService],
  useFactory: async (config: ConfigService) => {
    const databaseUrl = config.get<string>('DATABASE_URL');
    if (!databaseUrl) {
      throw new Error('DATABASE_URL missing (should not happen)');
    }

    const pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
    });

    const db = drizzle(pool);

    return { db, pool };
  },
};
