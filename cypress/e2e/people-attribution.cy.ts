/**
 * People slice — attribution (TEST-PLAN-people-slice C1).
 *
 * Every write is stamped with the acting person, shown by name, and the choice
 * of person is per device. Not covered here (see TEST-RESULTS-people-slice):
 * #11's "Coined … by" location.
 */

import { ORG, MECH, visitWithPeople, openPath, badge, switcher, actAs, snackbarGone, card, openDetails, closeDetails, rename, editText, fieldDetailsText } from '../support/people';

describe('people: attribution', () => {
    beforeEach(() => {
        visitWithPeople();
        cy.createNode('Pump');
        cy.get('[aria-label="Open Pump"]').click();
        cy.expandCard('Pump');
    });

    it('starts as Local user and stamps edits with the chosen person, without a reload', () => {
        badge().should('have.text', 'Local user');
        editText('Description', 'first');

        cy.window().then((win) => { (win as unknown as Record<string, unknown>).__noReload = true; });
        snackbarGone();
        badge().click();
        switcher().should('be.visible').contains('Act as', { matchCase: false });
        switcher().find('button').then(($b) => {
            const names = [...$b].map((b) => b.textContent ?? '');
            expect(names).to.deep.equal([...names].sort((a, b) => a.localeCompare(b)));
        });
        switcher().contains('button', 'Dana Okafor').click();
        switcher().should('not.exist');
        badge().should('have.text', 'Dana Okafor');
        cy.window().should('have.property', '__noReload', true);

        // Dana has her own view state (C6): the card starts closed for her.
        cy.expandCard('Pump');
        editText('Description', 'second');
        fieldDetailsText('Description').then((t) => {
            expect(t).to.contain('Dana Okafor').and.to.contain('Local user');
            expect(t.indexOf('Dana Okafor')).to.be.lessThan(t.indexOf('Local user'));
        });
    });

    it('shows names, never ids, in node details and the deleted-fields list', () => {
        openDetails('Pump').should('contain', 'by Local user');
        closeDetails('Pump');

        actAs('Sam Lindqvist');
        rename('Pump', 'Pump Renamed');

        cy.expandCard('Pump Renamed');
        cy.contains('label', 'Tags:').parent().find('[aria-label="Expand field details"]').click();
        cy.contains('label', 'Tags:').parent().contains('button', 'Tools').click();
        cy.get('[aria-label="Delete this field"]').click();
        openDetails('Pump Renamed').contains('button', 'Node Tools').click();
        cy.get('[aria-label="Deleted fields"]').should('contain', 'Tags').and('contain', 'Sam Lindqvist');
    });

    it('refreshes an open details panel after a rename (C1 #7)', () => {
        openDetails('Pump').should('contain', 'by Local user').and('contain', 'v0');
        // Renamed while the panel is open: it follows without a reopen.
        rename('Pump', 'Pump A');
        card('Pump A').parent().should('contain', 'v1');
        actAs('Sam Lindqvist');
        rename('Pump A', 'Pump B');
        // Sam has his own view state, so the panel reopens rather than stays open.
        openDetails('Pump B').should('contain', 'by Sam Lindqvist').and('contain', 'v2');
    });

    it('remembers the person across a reload and follows a rename', () => {
        actAs('Sam Lindqvist');
        cy.reload();
        cy.window({ timeout: 30000 }).should('have.property', '__syncStatus');
        badge().should('have.text', 'Sam Lindqvist');

        openPath([...MECH, 'Sam Lindqvist']);
        rename('Sam Lindqvist', 'Sam L.');
        badge().should('have.text', 'Sam L.');
    });

    it('falls back to Local user when the acting person is deleted, and back on Undo', () => {
        actAs('Priya Nair');
        openPath(MECH);
        openDetails('Priya Nair').contains('button', 'Node Tools').click();
        card('Priya Nair').parent().contains('button', /^Delete/).click();
        badge().should('have.text', 'Local user');
        cy.get('[role="status"]').contains('button', 'Undo').click();
        badge().should('have.text', 'Priya Nair');
    });

    it('stamps Local user once the acting person is gone', () => {
        actAs('Priya Nair');
        openPath(MECH);
        openDetails('Priya Nair').contains('button', 'Node Tools').click();
        card('Priya Nair').parent().contains('button', /^Delete/).click();
        badge().should('have.text', 'Local user');
        snackbarGone();
        badge().click();
        switcher().should('not.contain', 'Priya Nair');
        cy.get('[aria-label="Close person switcher"]').click();
        openPath([...ORG, 'Maintenance', 'Morgan Reyes']);
        cy.expandCard('Morgan Reyes');
        editText('Email', 'morgan2@example.com');
        fieldDetailsText('Email').then((t) => {
            expect(t.indexOf('Local user')).to.be.greaterThan(-1);
            expect(t).not.to.contain('Priya');
        });
    });
});
