import * as Joi from 'joi';

export const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),

  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgres', 'postgresql'] })
    .required(),

  // nanti dipakai buat sql_run
  SQL_STATEMENT_TIMEOUT_MS: Joi.number().integer().min(100).default(2000),

  SQL_MAX_LIMIT: Joi.number().integer().min(1).max(1000).default(100),
});
