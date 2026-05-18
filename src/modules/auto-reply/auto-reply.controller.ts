import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RequireRole } from '../auth/decorators/auth.decorators';
import { ApiKeyRole } from '../auth/entities/api-key.entity';
import { AutoReplyService } from './auto-reply.service';
import { AutoReplyConfigResponseDto, UpsertAutoReplyConfigDto } from './dto/auto-reply.dto';

@ApiTags('auto-reply')
@Controller('sessions/:sessionId/auto-reply')
export class AutoReplyController {
  constructor(private readonly autoReplyService: AutoReplyService) {}

  @Get()
  @ApiOperation({ summary: 'Get auto-reply configuration for a session' })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiResponse({ status: 200, type: AutoReplyConfigResponseDto })
  async get(@Param('sessionId') sessionId: string): Promise<AutoReplyConfigResponseDto> {
    return this.autoReplyService.getConfig(sessionId);
  }

  @Put()
  @RequireRole(ApiKeyRole.OPERATOR)
  @ApiOperation({ summary: 'Upsert auto-reply configuration for a session (operator/admin only)' })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiResponse({ status: 200, type: AutoReplyConfigResponseDto })
  async upsert(
    @Param('sessionId') sessionId: string,
    @Body() dto: UpsertAutoReplyConfigDto,
  ): Promise<AutoReplyConfigResponseDto> {
    return this.autoReplyService.upsertConfig(sessionId, dto);
  }
}
