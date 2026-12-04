/**
 * People slice — the Linked from band (TEST-PLAN-people-slice C5).
 *
 * Node details list what links here, grouped by the link's label, with the
 * linking owners as buttons, A–Z; the band is absent when nothing links in.
 */

import { ROLES, MECH, ELEC, visitWithPeople, openPath, card, openDetails, closeDetails, rename, fieldValue } from '../support/people';

/** The band's rows as "Label ← Owner, Owner". */
const bandRows = (name: string) =>
    openDetails(name).find('li').then(($li) =>
        [...$li].filter((li) => li.textContent?.includes('←')).map((li) => {
            const label = li.querySelector(':scope > span')?.textContent ?? '';
            const owners = [...li.querySelectorAll('button')].map((b) => b.textContent).join(', ');
            return `${label} ← ${owners}`;
        }));

describe('people: Linked from', () => {
    beforeEach(() => visitWithPeople({ tree: true }));

    it('lists role holders and approvers above Node Tools, and travels to an owner', () => {
        openPath(ROLES);
        openDetails('Supervisor').find('button').should(($b) => {
            const heads = [...$b].map((b) => b.textContent?.trim()).filter((t) => /^(Linked from|Node Tools)$/i.test(t ?? ''));
            expect(heads).to.deep.equal(['Linked from', 'Node Tools']);
        });
        closeDetails('Supervisor');
        bandRows('Supervisor').should('deep.equal', ['Approver ← Authorised person, Technician', 'Role ← Alex Moreau, Dana Okafor']);
        cy.get('[aria-label="Show Dana Okafor, linked as Role"]').click();
        cy.contains('article h2', /^Mechanical crew$/).should('be.visible');
        cy.contains('article h2', /^Dana Okafor$/).should('be.visible');
    });

    it('is absent where nothing links in', () => {
        openPath(['Workshop & Utilities']);
        openDetails('Air Compressor').contains('button', /^Linked from$/i).should('not.exist');
    });

    it('follows re-pointing, deletion, Undo and renames', () => {
        openPath([...ELEC, 'Alex Moreau']);
        cy.expandCard('Alex Moreau');
        fieldValue('Role').dblclick();
        cy.get('input[type="search"]:visible').type('Technician{enter}');
        fieldValue('Role').should('have.text', 'Roles / Technician');
        openPath(ROLES);
        bandRows('Supervisor').should('deep.equal', ['Approver ← Authorised person, Technician', 'Role ← Dana Okafor']);
        closeDetails('Supervisor');
        bandRows('Technician').should('deep.equal', ['Role ← Alex Moreau, Jo Tanaka, Priya Nair, Sam Lindqvist']);
        closeDetails('Technician');

        openPath([...MECH, 'Dana Okafor']);
        cy.expandCard('Dana Okafor');
        cy.get('label').filter((_, el) => el.textContent === 'Role:').first().parent().as('danaRole');
        cy.get('@danaRole').find('[aria-label="Expand field details"]').click();
        cy.get('@danaRole').contains('button', 'Tools').click();
        cy.get('[aria-label="Delete this field"]').click();
        openPath(ROLES);
        bandRows('Supervisor').should('deep.equal', ['Approver ← Authorised person, Technician']);
        cy.get('[role="status"]').contains('button', 'Undo').click();
        closeDetails('Supervisor');
        bandRows('Supervisor').should('deep.equal', ['Approver ← Authorised person, Technician', 'Role ← Dana Okafor']);
        closeDetails('Supervisor');

        openPath([...MECH, 'Dana Okafor']);
        rename('Dana Okafor', 'Dana O.');
        openPath(ROLES);
        bandRows('Supervisor').should('deep.equal', ['Approver ← Authorised person, Technician', 'Role ← Dana O.']);
        card('Supervisor').should('exist');
    });
});
