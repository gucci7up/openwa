import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HookManager } from '../../core/hooks';
import { MessageService } from '../message/message.service';
import { AutoReplyService } from './auto-reply.service';
import type { IncomingMessage } from '../../engine/interfaces/whatsapp-engine.interface';

@Injectable()
export class AutoReplyProcessor implements OnModuleInit {
  private readonly logger = new Logger(AutoReplyProcessor.name);
  private readonly lastSentAt = new Map<string, number>();

  constructor(
    private readonly hookManager: HookManager,
    private readonly autoReplyService: AutoReplyService,
    private readonly messageService: MessageService,
  ) {}

  onModuleInit(): void {
    this.hookManager.register(
      'builtin:auto-reply-config',
      'message:received',
      async ctx => {
        const sessionId = ctx.sessionId;
        if (!sessionId) return { continue: true, data: ctx.data };

        const msg = ctx.data as unknown as IncomingMessage;
        if (!msg || typeof msg !== 'object') return { continue: true, data: ctx.data };
        if (msg.fromMe) return { continue: true, data: ctx.data };

        const chatId = typeof msg.chatId === 'string' ? msg.chatId : '';
        if (!chatId) return { continue: true, data: ctx.data };

        const config = await this.autoReplyService.getConfig(sessionId);
        if (!config.enabled) return { continue: true, data: ctx.data };

        const isGroup = Boolean(msg.isGroup) || chatId.endsWith('@g.us');
        if (config.ignoreGroups && isGroup) return { continue: true, data: ctx.data };

        if (config.matchRegex) {
          try {
            const re = new RegExp(config.matchRegex, 'i');
            const body = typeof msg.body === 'string' ? msg.body : '';
            if (!re.test(body)) return { continue: true, data: ctx.data };
          } catch {
            return { continue: true, data: ctx.data };
          }
        }

        const key = `${sessionId}:${chatId}`;
        const now = Date.now();
        const last = this.lastSentAt.get(key);
        if (config.cooldownSeconds > 0 && last && now - last < config.cooldownSeconds * 1000) {
          return { continue: true, data: ctx.data };
        }

        try {
          if (config.type === 'text') {
            if (config.text) {
              await this.messageService.sendText(sessionId, { chatId, text: config.text });
            }
          } else if (config.type === 'image') {
            if (config.mediaUrl) {
              await this.messageService.sendImage(sessionId, {
                chatId,
                url: config.mediaUrl,
                caption: config.caption || undefined,
              });
            }
          } else if (config.type === 'document') {
            if (config.mediaUrl) {
              await this.messageService.sendDocument(sessionId, {
                chatId,
                url: config.mediaUrl,
                filename: config.filename || undefined,
              });
            }
          }
          this.lastSentAt.set(key, now);
        } catch (error) {
          this.logger.warn('Auto-reply failed', { sessionId, chatId, error: error instanceof Error ? error.message : String(error) });
        }

        return { continue: true, data: ctx.data };
      },
      60,
    );
  }
}
