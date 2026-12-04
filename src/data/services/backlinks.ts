/**
 * backlinks — "what links here", shaped for display (People slice).
 *
 * Links arrive from `getLinksTo(targetId)` (one scan behind one query — LATER →
 * *Edges have no inverse*). They are grouped by the link field's own `name` —
 * the label snapshotted from its Definition — so a role node reads
 * "Role ← Dana, Alex" and "Approver ← Technician" without the app knowing what a
 * role is. Owners are the nodes holding the link (`parentId`), each listed once
 * per label; `byOwnerName` puts them A–Z once their names are resolved.
 */

import type { Element } from '../models';

export type BacklinkGroup = { label: string; ownerIds: string[] };

export function groupBacklinks(links: readonly Pick<Element, 'name' | 'parentId'>[]): BacklinkGroup[] {
    const byLabel = new Map<string, string[]>();
    for (const link of links) {
        if (!link.parentId) continue; // an unparented link has no owner to show
        const label = link.name.trim() || 'Link';
        const owners = byLabel.get(label) ?? [];
        if (!owners.includes(link.parentId)) owners.push(link.parentId);
        byLabel.set(label, owners);
    }
    return [...byLabel.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([label, ownerIds]) => ({ label, ownerIds }));
}

/** Owners A–Z by name (id breaks a tie, so the order is stable). */
export const byOwnerName = (a: Pick<Element, 'id' | 'name'>, b: Pick<Element, 'id' | 'name'>): number =>
    a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
