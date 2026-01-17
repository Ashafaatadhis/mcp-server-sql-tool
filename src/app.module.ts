import { Module } from '@nestjs/common';
import { McpModule } from './mcp/mcp.module';
import { EnvModule } from './config/env.module';
import { SqlModule } from './sql/sql.module';

@Module({
  imports: [EnvModule, McpModule, SqlModule],
})
export class AppModule {}
