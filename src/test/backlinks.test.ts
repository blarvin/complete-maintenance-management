/**
 * Backlinks: `listLinksTo` (the reverse-edge scan) and `groupBacklinks`.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../data/storage/db';
import { IDBAdapter } from '../data/storage/IDBAdapter';
import { byOwnerName, groupBacklinks } from '../data/services/backlinks';

describe('listLinksTo', () => {
    let adapter: IDBAdapter;

    beforeEach(async () => {
        await db.delete();
        await db.open();
        adapter = new IDBAdapter();
        for (const [id, name] of [['role', 'Supervisor'], ['dana', 'Dana'], ['alex', 'Alex'], ['pump', 'Pump']]) {
            await adapter.createElement({ id, kind: 'node', parentId: null, name });
        }
        // Straight into Dexie: the adapter's create path wants a seeded Definition.
        const link = (id: string, parentId: string, name: string, targetId: string) =>
            db.elements.put({
                id, kind: 'internal-link', parentId, name, value: { targetId }, subtitle: null,
                siblingOrder: 0, definitionId: 'fd_x', treeType: 'business',
                updatedBy: 'localUser', updatedAt: 1, deletedAt: null,
            });
        await link('l1', 'dana', 'Role', 'role');
        await link('l2', 'alex', 'Role', 'role');
        await link('l3', 'pump', 'Linked Doc', 'dana');
        await link('l4', 'pump', 'Owner', 'role');
    });

    it('finds every live link pointing at the target, and nothing else', async () => {
        const ids = (await adapter.listLinksTo('role')).data.map((l) => l.id).sort();
        expect(ids).toEqual(['l1', 'l2', 'l4']);
    });

    it('drops deleted links', async () => {
        await adapter.softDeleteElement('l2');
        const ids = (await adapter.listLinksTo('role')).data.map((l) => l.id).sort();
        expect(ids).toEqual(['l1', 'l4']);
    });

    it('returns nothing for an unlinked element', async () => {
        expect((await adapter.listLinksTo('alex')).data).toEqual([]);
    });
});

describe('groupBacklinks', () => {
    it('groups owners by link label, labels A–Z, each owner once', () => {
        expect(
            groupBacklinks([
                { name: 'Role', parentId: 'dana' },
                { name: 'Approver', parentId: 'tech' },
                { name: 'Role', parentId: 'alex' },
                { name: 'Role', parentId: 'dana' },
                { name: '  ', parentId: 'x' },
                { name: 'Role', parentId: null },
            ]),
        ).toEqual([
            { label: 'Approver', ownerIds: ['tech'] },
            { label: 'Link', ownerIds: ['x'] },
            { label: 'Role', ownerIds: ['dana', 'alex'] },
        ]);
    });
});

describe('byOwnerName', () => {
    it('orders owners A–Z, id breaking a tie', () => {
        const owners = [{ id: 'b', name: 'Dana' }, { id: 'c', name: 'alex' }, { id: 'a', name: 'Dana' }];
        expect(owners.sort(byOwnerName).map((o) => o.id)).toEqual(['c', 'a', 'b']);
    });
});
