/*!
 * Ported from Fluid Functionalism — `registry/default/lib/utils.ts` at
 * github.com/mickadesign/fluid-functionalism@b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * (fluidfunctionalism.com). MIT License © 2026 Micka Touillaud — see
 * LICENSE.fluid-functionalism in this package.
 * Local changes: see PORTING.md.
 */

import type { CnFunction } from 'cn'
import { createCn } from 'cn/engine'
import tables from './cn/tables'

/**
 * clsx-style joining plus tailwind-merge's conflict resolution, with modo's
 * own class groups (`./cn/config.ts`): `cn('text-modo-body', 'text-modo-muted-foreground')`
 * keeps both, as one is a size and the other a color. The groups are compiled
 * into `./cn/tables.js` at build time, so no config compiler ships.
 */
export const cn: CnFunction = createCn(tables)
