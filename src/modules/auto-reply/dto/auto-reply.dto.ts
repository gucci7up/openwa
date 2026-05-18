import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUrl, Max, Min } from 'class-validator';
import type { AutoReplyMessageType } from '../entities/auto-reply-config.entity';

export class AutoReplyConfigResponseDto {
  @ApiProperty()
  sessionId: string;

  @ApiProperty()
  enabled: boolean;

  @ApiProperty()
  ignoreGroups: boolean;

  @ApiProperty()
  cooldownSeconds: number;

  @ApiPropertyOptional()
  matchRegex?: string | null;

  @ApiProperty({ enum: ['text', 'image', 'document'] })
  type: AutoReplyMessageType;

  @ApiPropertyOptional()
  text?: string | null;

  @ApiPropertyOptional()
  mediaUrl?: string | null;

  @ApiPropertyOptional()
  mimetype?: string | null;

  @ApiPropertyOptional()
  filename?: string | null;

  @ApiPropertyOptional()
  caption?: string | null;
}

export class UpsertAutoReplyConfigDto {
  @ApiProperty()
  @IsBoolean()
  enabled: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  ignoreGroups?: boolean;

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86_400)
  cooldownSeconds?: number;

  @ApiPropertyOptional({ description: 'Case-insensitive JS regex (without flags)' })
  @IsOptional()
  @IsString()
  matchRegex?: string;

  @ApiProperty({ enum: ['text', 'image', 'document'] })
  @IsIn(['text', 'image', 'document'])
  type: AutoReplyMessageType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  text?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  mediaUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mimetype?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  filename?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  caption?: string;
}
