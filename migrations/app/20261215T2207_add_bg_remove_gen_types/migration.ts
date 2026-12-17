#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/031ac8a80e5626901c5c9963d4545d025244fccd9f8247c6cfb3f4e6712b2373/contract';
import endContract from '../../snapshots/031ac8a80e5626901c5c9963d4545d025244fccd9f8247c6cfb3f4e6712b2373/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/833502bd691bd107e68784a520f95284dd53c021de4102dd961550cd281f1ab3/contract';
import startContract from '../../snapshots/833502bd691bd107e68784a520f95284dd53c021de4102dd961550cd281f1ab3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Generation',
        constraint: 'Generation_type_check_16be5509',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Generation',
        constraint: 'Generation_type_check_af53b3da',
        expression: sql`"type" IN ('generate', 'refine', 'edit', 'fill', 'background', 'remove')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
