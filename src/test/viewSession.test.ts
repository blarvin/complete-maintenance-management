/**
 * Where you were survives a reload (ISSUES #53).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadViewSession, saveViewSession, VIEW_SESSION_KEY } from '../state/viewSession';

const store = new Map<string, string>();
vi.stubGlobal('sessionStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
});

describe('viewSession', () => {
    beforeEach(() => sessionStorage.clear());

    it('starts at ROOT with nothing saved', () => {
        expect(loadViewSession()).toEqual({ view: { state: 'ROOT' }, history: [] });
    });

    it('round-trips a branch and its Back history', () => {
        saveViewSession({ state: 'BRANCH', elementId: 'n2' }, ['n1']);
        expect(loadViewSession()).toEqual({ view: { state: 'BRANCH', elementId: 'n2' }, history: ['n1'] });
    });

    it('forgets the branch on returning to ROOT', () => {
        saveViewSession({ state: 'BRANCH', elementId: 'n2' }, []);
        saveViewSession({ state: 'ROOT' }, []);
        expect(sessionStorage.getItem(VIEW_SESSION_KEY)).toBeNull();
    });

    it('treats junk as ROOT', () => {
        sessionStorage.setItem(VIEW_SESSION_KEY, '{"view":{"state":"BRANCH"}}');
        expect(loadViewSession().view).toEqual({ state: 'ROOT' });
        sessionStorage.setItem(VIEW_SESSION_KEY, 'not json');
        expect(loadViewSession().view).toEqual({ state: 'ROOT' });
    });
});
