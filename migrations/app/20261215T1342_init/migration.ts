#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/cadef84a4089609e5833a3728833c0440c7acafe798e97ffec3309e5aea3c2dd/contract';
import endContract from '../../snapshots/cadef84a4089609e5833a3728833c0440c7acafe798e97ffec3309e5aea3c2dd/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Asset',
        columns: [
          col('chatId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('cloudinaryId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('generationId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('height', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('metadata', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('parentId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('width', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Chat',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('headline', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('metadata', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('rootAssetId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('selectedAssetId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CreditTransaction',
        columns: [
          col('amount', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('generationId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'CreditTransaction_type_check_6d7bc55f',
            sql`"type" IN ('allowance', 'generation', 'refund', 'topup')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Generation',
        columns: [
          col('chatId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('cost', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('idempotencyKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('messageId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Generation_status_check_d0e38641',
            sql`"status" IN ('queued', 'running', 'succeeded', 'failed')`,
          ),
          checkExpression(
            'Generation_type_check_ce055792',
            sql`"type" IN ('generate', 'edit', 'fill')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Message',
        columns: [
          col('chatId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Message_role_check_207dfd80', sql`"role" IN ('user', 'assistant')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Generation',
        constraint: 'Generation_idempotencyKey_key',
        columns: ['idempotencyKey'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Asset',
        index: 'Asset_chatId_idx_53965835',
        columns: ['chatId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Asset',
        index: 'Asset_generationId_idx_bba1b6e1',
        columns: ['generationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Asset',
        index: 'Asset_parentId_idx_6a68f597',
        columns: ['parentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Asset',
        index: 'Asset_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Chat',
        index: 'Chat_rootAssetId_idx_ffb0f2ac',
        columns: ['rootAssetId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Chat',
        index: 'Chat_selectedAssetId_idx_a1724b25',
        columns: ['selectedAssetId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Chat',
        index: 'Chat_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CreditTransaction',
        index: 'CreditTransaction_generationId_idx_bba1b6e1',
        columns: ['generationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CreditTransaction',
        index: 'CreditTransaction_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Generation',
        index: 'Generation_chatId_idx_53965835',
        columns: ['chatId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Generation',
        index: 'Generation_messageId_idx_3cdded8d',
        columns: ['messageId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Generation',
        index: 'Generation_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_chatId_idx_53965835',
        columns: ['chatId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Asset',
        foreignKey: {
          name: 'Asset_chatId_fkey',
          columns: ['chatId'],
          references: { schema: 'public', table: 'Chat', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Asset',
        foreignKey: {
          name: 'Asset_generationId_fkey',
          columns: ['generationId'],
          references: { schema: 'public', table: 'Generation', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Asset',
        foreignKey: {
          name: 'Asset_parentId_fkey',
          columns: ['parentId'],
          references: { schema: 'public', table: 'Asset', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Asset',
        foreignKey: {
          name: 'Asset_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Chat',
        foreignKey: {
          name: 'Chat_rootAssetId_fkey',
          columns: ['rootAssetId'],
          references: { schema: 'public', table: 'Asset', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Chat',
        foreignKey: {
          name: 'Chat_selectedAssetId_fkey',
          columns: ['selectedAssetId'],
          references: { schema: 'public', table: 'Asset', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Chat',
        foreignKey: {
          name: 'Chat_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CreditTransaction',
        foreignKey: {
          name: 'CreditTransaction_generationId_fkey',
          columns: ['generationId'],
          references: { schema: 'public', table: 'Generation', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CreditTransaction',
        foreignKey: {
          name: 'CreditTransaction_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Generation',
        foreignKey: {
          name: 'Generation_chatId_fkey',
          columns: ['chatId'],
          references: { schema: 'public', table: 'Chat', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Generation',
        foreignKey: {
          name: 'Generation_messageId_fkey',
          columns: ['messageId'],
          references: { schema: 'public', table: 'Message', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Generation',
        foreignKey: {
          name: 'Generation_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Message',
        foreignKey: {
          name: 'Message_chatId_fkey',
          columns: ['chatId'],
          references: { schema: 'public', table: 'Chat', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
