/**
 * demoPeople — a dev-only example organisation, minted on demand from the
 * console (`window.__mintDemoPeople()`, registered in `sync/devTools.ts`).
 *
 * It shows the People shapes rather than fixing them (SPEC → *My Maintenance
 * App & People*):
 * - **Roles are plain nodes**, here gathered under a `Roles` node in the
 *   Organisation. Each carries an `Approver` link to another role — one
 *   arrangement among many an organisation might choose.
 * - **Teams are plain nodes** holding `person` Elements.
 * - **Holding a role is a `Role` link** on the person, one per role; Dana holds two.
 * - **A role can live anywhere**: "Authorised person" is scoped to one job in the
 *   demo asset tree, when that tree has been minted (`__mintDemoTree()`).
 *
 * Minted through the command bus like `demoTree.ts`, so rows sync and carry
 * history. Deterministic `demo_*` ids; the existence check makes a re-run a
 * clean no-op. Field Definitions are the bundled pack's `fd_role`,
 * `fd_approver` and `fd_email`.
 */

import { getCommandBus } from '../commands';
import { db } from '../storage/db';
import { APP_CHROME_IDS, DEFINITION_IDS } from '../definitionIds';
import type { DataFieldValue, Kind } from '../models';

type DemoField = { definitionId: string; value: DataFieldValue };
type DemoNode = { id: string; name: string; kind?: Kind; fields?: DemoField[]; children?: DemoNode[] };

const ROLE = 'fd_role';
const APPROVER = 'fd_approver';
const EMAIL = 'fd_email';

const role = (id: string): DemoField => ({ definitionId: ROLE, value: { targetId: id } });
const approver = (id: string): DemoField => ({ definitionId: APPROVER, value: { targetId: id } });
const email = (address: string): DemoField => ({ definitionId: EMAIL, value: address });
/** `Type Of` — what the create picker reads to offer "+ Add Crew" and friends. */
const typeOf = (value: string): DemoField => ({ definitionId: DEFINITION_IDS.typeOf, value });

const person = (id: string, name: string, address: string, ...roles: string[]): DemoNode => ({
    id,
    name,
    kind: 'person',
    fields: [typeOf('Staff'), email(address), ...roles.map(role)],
});

const DEMO_ORG: DemoNode[] = [
    {
        id: 'demo_roles',
        name: 'Roles',
        children: [
            { id: 'demo_role_technician', name: 'Technician', fields: [typeOf('Role'), approver('demo_role_supervisor')] },
            { id: 'demo_role_supervisor', name: 'Supervisor', fields: [typeOf('Role'), approver('demo_role_manager')] },
            { id: 'demo_role_manager', name: 'Maintenance Manager', fields: [typeOf('Role'), approver('demo_role_manager')] },
            { id: 'demo_role_app_admin', name: 'App Admin', fields: [typeOf('Role')] },
        ],
    },
    {
        id: 'demo_team_maintenance',
        name: 'Maintenance',
        fields: [typeOf('Department')],
        children: [
            person('demo_person_morgan', 'Morgan Reyes', 'morgan@example.com', 'demo_role_manager'),
            {
                id: 'demo_team_mechanical',
                name: 'Mechanical crew',
                fields: [typeOf('Crew')],
                children: [
                    person('demo_person_dana', 'Dana Okafor', 'dana@example.com', 'demo_role_supervisor', 'demo_role_app_admin'),
                    person('demo_person_sam', 'Sam Lindqvist', 'sam@example.com', 'demo_role_technician'),
                    person('demo_person_priya', 'Priya Nair', 'priya@example.com', 'demo_role_technician'),
                ],
            },
            {
                id: 'demo_team_electrical',
                name: 'Electrical crew',
                fields: [typeOf('Crew')],
                children: [
                    person('demo_person_alex', 'Alex Moreau', 'alex@example.com', 'demo_role_supervisor'),
                    person('demo_person_jo', 'Jo Tanaka', 'jo@example.com', 'demo_role_technician'),
                ],
            },
        ],
    },
];

/** The demo tree's first job (Air Compressor → "Replace intake filter"). */
const DEMO_JOB_ID = 'demo_air_compressor::job::0';
const JOB_ROLE_ID = 'demo_role_authorised_person';

const SENTINEL_ID = DEMO_ORG[0].id;

async function mintNode(node: DemoNode, parentId: string): Promise<number> {
    const bus = getCommandBus();
    await bus.execute({
        type: 'CREATE_ELEMENT',
        payload: { id: node.id, kind: node.kind ?? 'node', parentId, name: node.name, subtitle: null },
    });
    let minted = 1;
    let order = 0;
    for (const field of node.fields ?? []) {
        await bus.execute({
            type: 'CREATE_ELEMENT_FROM_DEFINITION',
            payload: {
                // The order suffix keeps two Role fields on one person distinct.
                id: `${node.id}::f::${field.definitionId}::${order}`,
                parentId: node.id,
                definitionId: field.definitionId,
                initialValue: field.value,
                siblingOrder: order++,
            },
        });
        minted += 1;
    }
    for (const child of node.children ?? []) {
        minted += await mintNode(child, node.id);
    }
    return minted;
}

/** Mint the demo organisation, or report that it is already there. */
export async function mintDemoPeople(): Promise<string> {
    if (await db.elements.get(SENTINEL_ID)) return 'Demo people already minted — run __wipeLocal() to re-mint';

    let minted = 0;
    for (const node of DEMO_ORG) {
        minted += await mintNode(node, APP_CHROME_IDS.org);
    }

    // A role that is not the organisation's: scoped to one job, held by Sam.
    let jobRole = 'skipped (run __mintDemoTree() first for the job-scoped role)';
    if (await db.elements.get(DEMO_JOB_ID)) {
        minted += await mintNode(
            { id: JOB_ROLE_ID, name: 'Authorised person', fields: [typeOf('Role'), approver('demo_role_supervisor')] },
            DEMO_JOB_ID,
        );
        await getCommandBus().execute({
            type: 'CREATE_ELEMENT_FROM_DEFINITION',
            payload: {
                id: `demo_person_sam::f::${ROLE}::job`,
                siblingOrder: 9,
                parentId: 'demo_person_sam',
                definitionId: ROLE,
                initialValue: { targetId: JOB_ROLE_ID },
            },
        });
        minted += 1;
        jobRole = 'included';
    }
    return `Demo people minted — ${minted} Elements; job-scoped role ${jobRole}`;
}
