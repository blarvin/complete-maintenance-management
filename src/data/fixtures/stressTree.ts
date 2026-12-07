/**
 * stressTree — a dev-only long-content fixture, minted on demand from the
 * console (`window.__mintStressTree()`, registered in `sync/devTools.ts`).
 *
 * Exists to check layout at phone width, not to look like real data: long
 * node titles and subtitles, unbroken strings (serials, part codes, URLs), a
 * field label longer than `--label-width`, a long multi-word value, and a chain
 * seven levels deep so the breadcrumb trail runs long. Every string a layout
 * must wrap, break or ellipsize is here. Minted through the command bus like
 * `demoTree.ts`, whose node shape and minting it reuses.
 *
 * Idempotent by existence check, as the demo tree is.
 */

import { getCommandBus } from '../commands';
import { db } from '../storage/db';
import { f, mintNode, type DemoNode } from './demoTree';

const LONG_LABEL_DEFINITION_ID = 'fd_stress_long_label';
const LONG_LABEL = 'Manufacturer Recommended Lubrication Interval';

const UNBROKEN_SERIAL = 'SN-AF2251XQ0000099887766554433221100REVC';
const UNBROKEN_URL = 'https://example.com/manuals/compressors/ga22-vsd-plus/service-and-maintenance-handbook-rev-c.pdf';
const LONG_VALUE =
    'Isolate the compressor at the main switch, lock out and tag, then bleed the receiver and every downstream line to atmosphere before opening any fitting.';

/** One level of the deep chain; the deepest carries the long-string fields. */
function level(depth: number, child?: DemoNode): DemoNode {
    return {
        id: `stress_level_${depth}`,
        name:
            depth === 1
                ? 'Stress Test: Long Content And Deep Nesting'
                : `Level ${depth} Subassembly With A Fairly Long Descriptive Name`,
        subtitle:
            depth % 2 === 0
                ? `Unbroken part code ${UNBROKEN_SERIAL}`
                : 'A subtitle long enough to wrap onto a second line at phone width, on purpose',
        children: child ? [child] : undefined,
        fields:
            depth === 7
                ? [
                      f('fd_serial_number', UNBROKEN_SERIAL),
                      f('fd_part_number', 'PN-0000123456789-ABCDEFGHIJKLMNOP-XYZ'),
                      f('fd_note', UNBROKEN_URL),
                      f('fd_safety_notes', LONG_VALUE),
                      f(LONG_LABEL_DEFINITION_ID, 'Every 500 operating hours or six months'),
                  ]
                : undefined,
    };
}

export async function mintStressTree(): Promise<string> {
    if (await db.elements.get('stress_level_1')) {
        return 'Stress tree already minted — run __wipeLocal() to re-mint';
    }

    if (!(await db.elements.get(LONG_LABEL_DEFINITION_ID))) {
        await getCommandBus().execute({
            type: 'CREATE_DEFINITION',
            payload: { id: LONG_LABEL_DEFINITION_ID, kind: 'text-kv', label: LONG_LABEL, config: {} },
        });
    }

    let chain: DemoNode | undefined;
    for (let depth = 7; depth >= 1; depth--) chain = level(depth, chain);

    const minted = await mintNode(chain!, null);
    return `Stress tree minted — ${minted} Elements, 7 levels deep`;
}
