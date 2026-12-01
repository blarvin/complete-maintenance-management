/**
 * People slice — the link target picker (TEST-PLAN-people-slice C2).
 *
 * Search by typing; only a deliberate pick (tap, or Enter for the top result)
 * commits. Blur and Escape cancel, so stray text is never written.
 */

import { ROLES, MECH, visitWithPeople, openPath, actAs, rename, fieldValue, fieldDetailsText } from '../support/people';

const search = () => cy.get('input[type="search"]:visible');
const results = () => cy.get('[role="listbox"]:visible');

describe('people: link target picker', () => {
    beforeEach(() => {
        visitWithPeople();
        actAs('Dana Okafor');
        openPath([...MECH, 'Dana Okafor']);
        cy.expandCard('Dana Okafor');
        fieldValue('Role').should('have.text', 'Roles / Supervisor');
    });

    it('searches by name, excludes lenses and chrome, and says when nothing matches', () => {
        fieldValue('Role').dblclick();
        search().should('be.focused').and('have.attr', 'placeholder', 'Search to change…');
        search().type('tech');
        results().find('[role="option"]').should('have.length', 1).first()
            .should('contain', 'Technician').and('contain', 'Organisation / Roles');
        search().type('zzz');
        results().should('have.text', 'No matches');
        ['jobs', 'logbook', 'library', 'my maintenance'].forEach((q) => {
            search().clear().type(q);
            results().should('have.text', 'No matches');
        });
    });

    it('never commits on blur or Escape', () => {
        fieldValue('Role').dblclick();
        search().type('super');
        search().blur();
        search().should('not.exist');
        fieldValue('Role').should('have.text', 'Roles / Supervisor');

        cy.wait(1500); // a tap straight after an edit closes can be swallowed (ISSUES #59)
        fieldValue('Role').dblclick();
        search().type('super{esc}');
        search().should('not.exist');
        fieldValue('Role').should('have.text', 'Roles / Supervisor');
        fieldDetailsText('Role').should('not.contain', 'Dana Okafor');
    });

    it('commits a tapped result, travels with →, and attributes the change', () => {
        fieldValue('Role').dblclick();
        search().type('mana');
        results().contains('button', 'Maintenance Manager').click();
        cy.contains('[role="status"]', 'Field updated').should('be.visible');
        fieldValue('Role').should('have.text', 'Roles / Maintenance Manager');
        fieldDetailsText('Role').should('contain', 'Dana Okafor').and('contain', 'demo_role_supervisor');

        cy.get('[aria-label^="Show "][aria-label$="Roles / Maintenance Manager"]').first().click();
        cy.contains('article h2', /^Roles$/).should('be.visible');
        cy.contains('article h2', /^Maintenance Manager$/).should('be.visible');
    });

    it('Enter picks the top result, Enter on an empty box removes the link, and an id finds its node', () => {
        fieldValue('Role').dblclick();
        search().type('Supervi{enter}');
        fieldValue('Role').should('have.text', 'Roles / Supervisor');

        fieldValue('Role').dblclick();
        search().clear().type('{enter}');
        fieldValue('Role').should('have.text', 'No link');

        // A double-tap straight after a commit can be swallowed (see
        // TEST-RESULTS-people-slice C2 #12, ISSUES #59); settle first.
        cy.wait(1500);
        fieldValue('Role').dblclick();
        search().type('demo_role_technician');
        results().find('[role="option"]').first().should('contain', 'Technician');
        search().type('{enter}');
        fieldValue('Role').should('have.text', 'Roles / Technician');
    });

    it('follows a rename of the target without a reload', () => {
        openPath([...ROLES, 'Technician']);
        rename('Technician', 'Tech Lead');
        openPath([...MECH, 'Sam Lindqvist']);
        cy.expandCard('Sam Lindqvist');
        fieldValue('Role').should('have.text', 'Roles / Tech Lead');
    });
});
