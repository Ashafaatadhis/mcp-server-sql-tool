import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module';
import { McpController } from './mcp.controller';

@Module({
  imports: [DbModule],
  controllers: [McpController],
})
export class McpModule {}
