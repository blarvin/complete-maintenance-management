/**
 * In-memory node index used for synchronous navigation helpers.
 * Keeps only the minimal fields required for breadcrumbs/path computation.
 */

import type { Element, Kind } from './models';
import { isProvisionedLens } from '../kinds/provisionPolicy';
import { isChromeKind } from './appChrome';

export type NodeSummary = {
    id: string;
    parentId: string | null;
    name: string;
    /** Optional only for older callers/tests; search uses it to drop lenses and chrome. */
    kind?: Kind;
};

const nodeMap = new Map<string, NodeSummary>();

/**
 * Fully rebuild the node index using the provided nodes.
 * Only active (non-deleted) nodes should be supplied.
 */
export function initializeNodeIndex(nodes: (Pick<Element, 'id' | 'parentId' | 'name'> & { kind?: Kind })[]): void {
    nodeMap.clear();
    for (const node of nodes) {
        nodeMap.set(node.id, {
            id: node.id,
            parentId: node.parentId,
            name: node.name,
            kind: node.kind,
        });
    }
}

/**
 * Insert or update a node summary in O(1).
 */
export function upsertNodeSummary(summary: NodeSummary): void {
    nodeMap.set(summary.id, summary);
}

/**
 * Remove a node from the index in O(1).
 */
export function removeNodeSummary(nodeId: string): void {
    nodeMap.delete(nodeId);
}

/**
 * Reset the index. Useful for tests or complete re-hydration.
 */
export function clearNodeIndex(): void {
    nodeMap.clear();
}

/**
 * Compute the ancestor path synchronously by following parent pointers.
 * Returns the path ordered from root → current node.
 */
export function getAncestorPath(nodeId: string): Array<{ id: string; name: string }> {
    const path: Array<{ id: string; name: string }> = [];
    const visited = new Set<string>();

    let currentId: string | null = nodeId;
    while (currentId) {
        if (visited.has(currentId)) {
            // Defensive guard against accidental cycles.
            break;
        }
        visited.add(currentId);

        const summary = nodeMap.get(currentId);
        if (!summary) {
            break;
        }

        path.unshift({
            id: summary.id,
            name: summary.name,
        });

        currentId = summary.parentId;
    }

    return path;
}

/**
 * A node's short address — nearest ancestor and its own name, "Roles /
 * Supervisor" — as a link field renders its target. Null when the id is not a
 * live node in the index (a Field target, a deleted node, not yet synced):
 * callers fall back to the id rather than invent a name.
 */
export function nodeAddress(nodeId: string): string | null {
    if (!nodeMap.has(nodeId)) return null;
    return getAncestorPath(nodeId).slice(-2).map((s) => s.name).join(' / ');
}

// ---------------------------------------------------------------------------
// Search — the first Search (People slice): link-target picking today, global
// search and Library search later. Synchronous over the in-memory index, so it
// is instant and works offline.
// ---------------------------------------------------------------------------

export type NodeSearchResult = { id: string; name: string; kind?: Kind; path: string[] };

/** Lenses (every node's Jobs/Logbook) and chrome would flood any query, and are never a target. */
const isSearchable = (summary: NodeSummary): boolean =>
    !summary.kind || (!isProvisionedLens(summary.kind) && !isChromeKind(summary.kind));

/** 0 exact · 1 starts with · 2 a word starts with · 3 contains · null no match. */
function matchRank(name: string, q: string): number | null {
    const n = name.toLowerCase();
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.split(/[\s/_.-]+/).some((w) => w.startsWith(q))) return 2;
    if (n.includes(q)) return 3;
    return null;
}

/**
 * Nodes whose name matches `query`, best first: exact, then prefix, then a word
 * prefix, then substring; ties go to the shorter address, then the name. A
 * query that is exactly a known id returns that node first, so pasting an id
 * still works. Each result carries its address (root first) for disambiguation:
 * a name alone is not an identity (SPEC → *Canonical element address*).
 */
export function searchNodes(query: string, limit = 8): NodeSearchResult[] {
    const raw = query.trim();
    if (!raw) return [];
    const q = raw.toLowerCase();

    const scored: Array<{ summary: NodeSummary; rank: number; depth: number }> = [];
    for (const summary of nodeMap.values()) {
        if (!isSearchable(summary)) continue;
        const rank = summary.id === raw ? -1 : matchRank(summary.name, q);
        if (rank === null) continue;
        scored.push({ summary, rank, depth: getAncestorPath(summary.id).length });
    }
    scored.sort((a, b) =>
        a.rank - b.rank || a.depth - b.depth || a.summary.name.localeCompare(b.summary.name));

    return scored.slice(0, limit).map(({ summary }) => ({
        id: summary.id,
        name: summary.name,
        kind: summary.kind,
        path: getAncestorPath(summary.id).map((s) => s.name),
    }));
}

/** Whether an id names an indexed node. */
export const isIndexedNode = (id: string): boolean => nodeMap.has(id);
