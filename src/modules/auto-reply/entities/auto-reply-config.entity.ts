import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Session } from '../../session/entities/session.entity';

export type AutoReplyMessageType = 'text' | 'image' | 'document';

@Entity('auto_reply_configs')
export class AutoReplyConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  sessionId: string;

  @ManyToOne(() => Session, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sessionId' })
  session: Session;

  @Column({ type: 'boolean', default: false })
  enabled: boolean;

  @Column({ type: 'boolean', default: true })
  ignoreGroups: boolean;

  @Column({ type: 'int', default: 30 })
  cooldownSeconds: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  matchRegex: string | null;

  @Column({ type: 'varchar', length: 20, default: 'text' })
  type: AutoReplyMessageType;

  @Column({ type: 'text', nullable: true })
  text: string | null;

  @Column({ type: 'varchar', length: 2048, nullable: true })
  mediaUrl: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  mimetype: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  filename: string | null;

  @Column({ type: 'text', nullable: true })
  caption: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
