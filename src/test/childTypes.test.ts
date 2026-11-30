/**
 * childTypes — what a place's children already are, read from the classifier.
 */
import { describe, it, expect } from 'vitest';
import { childTypes } from '../data/services/childTypes';
import { classifierDefinition } from '../data/packs/activePack';
import { DEFINITION_IDS } from '../data/definitionIds';
import type { IElementQueries } from '../data/queries';
import type { Element, Kind } from '../data/models';

const el = (id: string, parentId: string | null, kind: Kind, extra: Partial<Element> = {}): Element => ({
    id, parentId, kind, name: id, subtitle: null, value: null, siblingOrder: 0,
    definitionId: null, treeType: 'business', updatedBy: 'localUser', updatedAt: 0, deletedAt: null, ...extra,
});
const typed = (owner: string, value: unknown): Element =>
    el(`${owner}::t`, owner, 'text-kv', { definitionId: DEFINITION_IDS.typeOf, value: value as Element['value'] });

function queries(els: Element[]): IElementQueries {
    return {
        getRootElements: async () => els.filter((e) => e.parentId === null),
        getElementById: async (id) => els.find((e) => e.id === id) ?? null,
        getChildren: async (pid) => els.filter((e) => e.parentId === pid),
        getDeletedChildren: async () => [],
        getChildrenByKind: async (pid, kind) => els.filter((e) => e.parentId === pid && e.kind === kind),
        getLinksTo: async () => [],
        getElementHistory: async () => [],
        nextSiblingOrder: async () => 0,
    };
}

describe('childTypes', () => {
    it('binds the classifier to Type Of', () => {
        expect(classifierDefinition()).toBe(DEFINITION_IDS.typeOf);
    });

    it('tallies by kind + case-folded type, most used first, first spelling shown', async () => {
        const els = [
            el('org', null, 'org'),
            el('a', 'org', 'node'), typed('a', 'Crew'),
            el('b', 'org', 'node'), typed('b', 'crew '),
            el('c', 'org', 'node'), typed('c', 'Role'),
            el('d', 'org', 'person'), typed('d', 'Staff'),
            el('e', 'org', 'person'), typed('e', 'Crew'), // same word, other kind: a separate option
            el('f', 'org', 'node'), typed('f', '   '),   // blank: ignored
            el('g', 'org', 'node'),                      // no Type Of field: ignored
            el('org::jobs', 'org', 'jobs'), typed('org::jobs', 'Lens'), // lenses never count
        ];
        expect(await childTypes('org', queries(els))).toEqual([
            { kind: 'node', typeOf: 'Crew', count: 2 },
            { kind: 'person', typeOf: 'Crew', count: 1 },
            { kind: 'node', typeOf: 'Role', count: 1 },
            { kind: 'person', typeOf: 'Staff', count: 1 },
        ]);
    });

    it('reads roots for ROOT, skipping chrome', async () => {
        const els = [
            el('app_root', null, 'app'), typed('app_root', 'App'),
            el('p1', null, 'node'), typed('p1', 'Pump'),
        ];
        expect(await childTypes(null, queries(els))).toEqual([{ kind: 'node', typeOf: 'Pump', count: 1 }]);
    });
});
