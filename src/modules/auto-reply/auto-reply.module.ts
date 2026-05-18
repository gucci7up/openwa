import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutoReplyConfig } from './entities/auto-reply-config.entity';
import { AutoReplyService } from './auto-reply.service';
import { AutoReplyController } from './auto-reply.controller';
import { AutoReplyProcessor } from './auto-reply.processor';
import { MessageModule } from '../message/message.module';

@Module({
  imports: [TypeOrmModule.forFeature([AutoReplyConfig], 'data'), MessageModule],
  controllers: [AutoReplyController],
  providers: [AutoReplyService, AutoReplyProcessor],
  exports: [AutoReplyService],
})
export class AutoReplyModule {}
