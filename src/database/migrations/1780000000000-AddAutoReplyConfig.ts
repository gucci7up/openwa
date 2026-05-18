import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAutoReplyConfig1780000000000 implements MigrationInterface {
  name = 'AddAutoReplyConfig1780000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const isPostgres = queryRunner.connection.options.type === 'postgres';

    if (isPostgres) {
      await this.upPostgres(queryRunner);
    } else {
      await this.upSqlite(queryRunner);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const isPostgres = queryRunner.connection.options.type === 'postgres';

    if (isPostgres) {
      await this.downPostgres(queryRunner);
    } else {
      await this.downSqlite(queryRunner);
    }
  }

  private async upSqlite(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "auto_reply_configs" ("id" varchar PRIMARY KEY NOT NULL, "sessionId" varchar NOT NULL, "enabled" boolean NOT NULL DEFAULT (0), "ignoreGroups" boolean NOT NULL DEFAULT (1), "cooldownSeconds" integer NOT NULL DEFAULT (30), "matchRegex" varchar(255), "type" varchar(20) NOT NULL DEFAULT ('text'), "text" text, "mediaUrl" varchar(2048), "mimetype" varchar(255), "filename" varchar(255), "caption" text, "createdAt" datetime NOT NULL DEFAULT (datetime('now')), "updatedAt" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "FK_auto_reply_session" FOREIGN KEY ("sessionId") REFERENCES "sessions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)`,
    );
    await queryRunner.query(`CREATE UNIQUE INDEX "UQ_auto_reply_sessionId" ON "auto_reply_configs" ("sessionId")`);
  }

  private async downSqlite(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_auto_reply_sessionId"`);
    await queryRunner.query(`DROP TABLE "auto_reply_configs"`);
  }

  private async upPostgres(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "auto_reply_configs" ("id" varchar PRIMARY KEY NOT NULL, "sessionId" varchar NOT NULL, "enabled" boolean NOT NULL DEFAULT false, "ignoreGroups" boolean NOT NULL DEFAULT true, "cooldownSeconds" integer NOT NULL DEFAULT 30, "matchRegex" varchar(255), "type" varchar(20) NOT NULL DEFAULT 'text', "text" text, "mediaUrl" varchar(2048), "mimetype" varchar(255), "filename" varchar(255), "caption" text, "createdAt" timestamp NOT NULL DEFAULT NOW(), "updatedAt" timestamp NOT NULL DEFAULT NOW(), CONSTRAINT "FK_auto_reply_session" FOREIGN KEY ("sessionId") REFERENCES "sessions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)`,
    );
    await queryRunner.query(`CREATE UNIQUE INDEX "UQ_auto_reply_sessionId" ON "auto_reply_configs" ("sessionId")`);
  }

  private async downPostgres(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_auto_reply_sessionId"`);
    await queryRunner.query(`DROP TABLE "auto_reply_configs"`);
  }
}
