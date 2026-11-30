/**
 * The people roster and the identity seam (People slice).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { initializePeople, handlePeopleEvent, people, personName, isPerson } from '../data/people';
import { getCurrentUserId, setCurrentPerson, currentPersonId } from '../context/userContext';
import { AUTHOR_ID_APP_DEVELOPER, USER_ID } from '../constants';
import type { Element } from '../data/models';
import { userCreatableChildKinds, allowedChildKinds } from '../kinds/childrenPolicy';

type Row = Pick<Element, 'id' | 'kind' | 'name' | 'deletedAt'>;
const person = (id: string, name: string, deletedAt: number | null = null): Row => ({ id, kind: 'person', name, deletedAt });

const written = (row: Row) => ({
    type: 'ELEMENT_WRITTEN' as const,
    origin: 'local' as const,
    element: { ...row, parentId: 'app_org', value: null, treeType: 'business' as const },
});

describe('people roster', () => {
    beforeEach(() => {
        initializePeople([person('p2', 'Zed'), person('p1', 'Ann'), person('gone', 'Old', 1), { id: 'n1', kind: 'node', name: 'Pump', deletedAt: null }]);
        setCurrentPerson(null);
    });

    it('holds only live people, sorted by name', () => {
        expect(people().map((p) => p.id)).toEqual(['p1', 'p2']);
    });

    it('follows writes: add, rename, delete; ignores other kinds', () => {
        handlePeopleEvent(written(person('p3', 'Bea')));
        handlePeopleEvent(written(person('p2', 'Abe')));
        handlePeopleEvent(written(person('p1', 'Ann', 5)));
        handlePeopleEvent(written({ id: 'n2', kind: 'node', name: 'Valve', deletedAt: null }));
        expect(people()).toEqual([{ id: 'p2', name: 'Abe' }, { id: 'p3', name: 'Bea' }]);
    });

    it('names authors, mapping the reserved ids to words', () => {
        expect(personName('p1')).toBe('Ann');
        expect(personName(AUTHOR_ID_APP_DEVELOPER)).toBe('App');
        expect(personName(USER_ID)).toBe('Local user');
        expect(personName('gone')).toBe('gone');
        expect(personName(undefined)).toBe('');
    });

    it('stamps the chosen live person, else falls back to localUser', () => {
        expect(getCurrentUserId()).toBe(USER_ID);
        setCurrentPerson('p2');
        expect(currentPersonId()).toBe('p2');
        expect(getCurrentUserId()).toBe('p2');
        // The chosen person is deleted: writes fall back rather than naming a ghost.
        handlePeopleEvent(written(person('p2', 'Zed', 9)));
        expect(isPerson('p2')).toBe(false);
        expect(getCurrentUserId()).toBe(USER_ID);
    });
});


describe('chrome rosters', () => {
    it('a template roster admits its seeded kinds without offering them for creation', () => {
        expect(allowedChildKinds('app')).toContain('org');
        expect(userCreatableChildKinds('app')).toEqual([]);
        expect(userCreatableChildKinds('library')).toEqual([]);
    });

    it('an open container offers person, so people can be added anywhere in the org tree', () => {
        expect(userCreatableChildKinds('org')).toContain('person');
        expect(userCreatableChildKinds('node')).toContain('person');
    });
});
