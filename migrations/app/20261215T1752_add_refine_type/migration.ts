#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/833502bd691bd107e68784a520f95284dd53c021de4102dd961550cd281f1ab3/contract';
import endContract from '../../snapshots/833502bd691bd107e68784a520f95284dd53c021de4102dd961550cd281f1ab3/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cadef84a4089609e5833a3728833c0440c7acafe798e97ffec3309e5aea3c2dd/contract';
import startContract from '../../snapshots/cadef84a4089609e5833a3728833c0440c7acafe798e97ffec3309e5aea3c2dd/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Generation',
        constraint: 'Generation_type_check_ce055792',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Generation',
        constraint: 'Generation_type_check_16be5509',
        expression: sql`"type" IN ('generate', 'refine', 'edit', 'fill')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
