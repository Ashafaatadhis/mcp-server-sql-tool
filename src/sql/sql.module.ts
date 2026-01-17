import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module';
import { SqlController } from './sql.controller';
import { SqlService } from './sql.service';

@Module({
  imports: [DbModule],
  controllers: [SqlController],
  providers: [SqlService],
  exports: [SqlService],
})
export class SqlModule {}
