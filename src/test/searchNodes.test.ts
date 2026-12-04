/**
 * searchNodes — the first Search, over the in-memory node index.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { initializeNodeIndex, searchNodes } from '../data/nodeIndex';

describe('searchNodes', () => {
    beforeEach(() => {
        initializeNodeIndex([
            { id: 'org', parentId: null, name: 'Organisation', kind: 'org' },
            { id: 'roles', parentId: 'org', name: 'Roles', kind: 'node' },
            { id: 'tech', parentId: 'roles', name: 'Technician', kind: 'node' },
            { id: 'senior', parentId: 'roles', name: 'Senior Technician', kind: 'node' },
            { id: 'biotech', parentId: 'org', name: 'Biotech liaison', kind: 'node' },
            { id: 'deep', parentId: 'senior', name: 'Technician', kind: 'node' },
            { id: 'org::jobs', parentId: 'org', name: 'Jobs', kind: 'jobs' },
            { id: 'lib_root', parentId: null, name: 'Field Library', kind: 'library' },
        ]);
    });

    it('ranks exact, then prefix, then word prefix, then substring; shallower first on ties', () => {
        expect(searchNodes('technician').map((r) => r.id)).toEqual(['tech', 'deep', 'senior']);
        expect(searchNodes('tech').map((r) => r.id)).toEqual(['tech', 'deep', 'senior', 'biotech']);
    });

    it('carries the address, root first', () => {
        expect(searchNodes('senior')[0].path).toEqual(['Organisation', 'Roles', 'Senior Technician']);
    });

    it('never offers lenses or chrome', () => {
        expect(searchNodes('jobs')).toEqual([]);
        expect(searchNodes('library')).toEqual([]);
    });

    it('finds a pasted id first, and nothing for a blank query', () => {
        expect(searchNodes('senior ')[0].id).toBe('senior');
        expect(searchNodes('deep')[0].id).toBe('deep');
        expect(searchNodes('   ')).toEqual([]);
    });

    it('respects the limit', () => {
        expect(searchNodes('e', 2)).toHaveLength(2);
    });
});
