import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutoReplyConfig } from './entities/auto-reply-config.entity';
import { UpsertAutoReplyConfigDto, type AutoReplyConfigResponseDto } from './dto/auto-reply.dto';

@Injectable()
export class AutoReplyService {
  constructor(
    @InjectRepository(AutoReplyConfig, 'data')
    private readonly repo: Repository<AutoReplyConfig>,
  ) {}

  async getConfig(sessionId: string): Promise<AutoReplyConfigResponseDto> {
    const existing = await this.repo.findOne({ where: { sessionId } });
    if (!existing) {
      return {
        sessionId,
        enabled: false,
        ignoreGroups: true,
        cooldownSeconds: 30,
        matchRegex: null,
        type: 'text',
        text: null,
        mediaUrl: null,
        mimetype: null,
        filename: null,
        caption: null,
      };
    }

    return {
      sessionId: existing.sessionId,
      enabled: existing.enabled,
      ignoreGroups: existing.ignoreGroups,
      cooldownSeconds: existing.cooldownSeconds,
      matchRegex: existing.matchRegex,
      type: existing.type,
      text: existing.text,
      mediaUrl: existing.mediaUrl,
      mimetype: existing.mimetype,
      filename: existing.filename,
      caption: existing.caption,
    };
  }

  async upsertConfig(sessionId: string, dto: UpsertAutoReplyConfigDto): Promise<AutoReplyConfigResponseDto> {
    this.validate(dto);

    const existing = await this.repo.findOne({ where: { sessionId } });
    const entity = existing || this.repo.create({ sessionId });

    entity.enabled = dto.enabled;
    entity.ignoreGroups = dto.ignoreGroups ?? true;
    entity.cooldownSeconds = dto.cooldownSeconds ?? 30;
    entity.matchRegex = dto.matchRegex?.trim() ? dto.matchRegex.trim() : null;
    entity.type = dto.type;
    entity.text = dto.text?.trim() ? dto.text : null;
    entity.mediaUrl = dto.mediaUrl?.trim() ? dto.mediaUrl : null;
    entity.mimetype = dto.mimetype?.trim() ? dto.mimetype : null;
    entity.filename = dto.filename?.trim() ? dto.filename : null;
    entity.caption = dto.caption?.trim() ? dto.caption : null;

    const saved = await this.repo.save(entity);
    return this.getConfig(saved.sessionId);
  }

  private validate(dto: UpsertAutoReplyConfigDto): void {
    if (dto.matchRegex) {
      try {
        new RegExp(dto.matchRegex, 'i');
      } catch {
        throw new BadRequestException('Invalid matchRegex');
      }
    }

    if (!dto.enabled) {
      return;
    }

    if (dto.type === 'text') {
      if (!dto.text?.trim()) {
        throw new BadRequestException('text is required when type=text');
      }
      return;
    }

    if (!dto.mediaUrl?.trim()) {
      throw new BadRequestException('mediaUrl is required when type is not text');
    }

    if (dto.type === 'document' && dto.filename && dto.filename.length > 255) {
      throw new BadRequestException('filename is too long');
    }
  }
}
