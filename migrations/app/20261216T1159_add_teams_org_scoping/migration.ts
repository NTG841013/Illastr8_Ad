#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/031ac8a80e5626901c5c9963d4545d025244fccd9f8247c6cfb3f4e6712b2373/contract';
import startContract from '../../snapshots/031ac8a80e5626901c5c9963d4545d025244fccd9f8247c6cfb3f4e6712b2373/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5171c41954d40e5df46914cfc1c282e72fbdb60255fd1a9f87e7d2fed637f571/contract';
import endContract from '../../snapshots/5171c41954d40e5df46914cfc1c282e72fbdb60255fd1a9f87e7d2fed637f571/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Asset',
        column: col('orgId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Chat',
        column: col('orgId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Generation',
        column: col('orgId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Message',
        column: col('senderImageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Message',
        column: col('senderName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Message',
        column: col('userId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'Asset',
        index: 'Asset_orgId_idx_c5e5aabe',
        columns: ['orgId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Chat',
        index: 'Chat_orgId_idx_c5e5aabe',
        columns: ['orgId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Generation',
        index: 'Generation_orgId_idx_c5e5aabe',
        columns: ['orgId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_userId_idx_a489d58a',
        columns: ['userId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
