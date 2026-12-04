/**
 * People slice — My Maintenance App chrome and Account (TEST-PLAN-people-slice C7).
 *
 * The chrome cannot be renamed or deleted and offers no create row; Account
 * shows who you act as and switches; Organisation is an ordinary node.
 * C7 #12: deleting Organisation hides everyone under it from ACT AS
 * (ISSUES #58). That Organisation does not come back on its own is the known gap.
 */

import { ORG, visitWithPeople, openPath, card, openDetails, closeDetails, rename, switcher, badge, actAs, snackbarGone } from '../support/people';

const titles = () => cy.get('article h2').then(($h) => [...$h].map((h) => h.textContent));

describe('people: My Maintenance App', () => {
    beforeEach(() => visitWithPeople());

    it('sits first, holds the three chrome nodes, and cannot be renamed or deleted', () => {
        titles().then((t) => expect(t.slice(0, 2)).to.deep.equal(['My Maintenance App', 'Field Library']));
        cy.get('[aria-label="Open My Maintenance App"]').click();
        titles().should('deep.equal', ['My Maintenance App', 'App Settings', 'Account', 'Organisation']);
        cy.get('button:visible').filter((_, b) => /^(\+ Add|Create New)/.test(b.textContent ?? '')).should('not.exist');

        card('My Maintenance App').find('h2').dblclick();
        cy.get('input[aria-label="Rename node"]').should('not.exist');

        ['My Maintenance App', 'App Settings', 'Account'].forEach((n) => {
            openDetails(n).should('contain', 'ID').contains('button', /^Node Tools$/i).should('not.exist');
            card(n).parent().contains('button', /^Delete/).should('not.exist');
            closeDetails(n);
        });

        cy.get('[aria-label="Open App Settings"]').click();
        cy.contains('App settings will live here.').should('be.visible');
    });

    it('Account shows nobody, switches person, and opens your record', () => {
        openPath(['My Maintenance App', 'Account']);
        cy.get('section[aria-label="Account"]').should('contain', 'Nobody yet — edits are recorded as Local user')
            .and('contain', 'Not set up')
            .and('not.contain', 'Open my record');
        cy.contains('button', 'Sign out').should('be.disabled');

        cy.contains('section[aria-label="Account"] button', 'Switch person').click();
        switcher().contains('button', 'Dana Okafor').click();
        cy.get('section[aria-label="Account"]').should('contain', 'Dana Okafor');
        cy.contains('button', 'Open my record').click();
        cy.get('article h2').first().should('have.text', 'Dana Okafor');
    });

    it('Organisation can be renamed, keeps its name over a reload, and has Node Tools', () => {
        openPath(ORG);
        rename('Organisation', 'Acme Industrial');
        cy.reload();
        cy.window({ timeout: 30000 }).should('have.property', '__syncStatus');
        // The reload keeps the branch (ISSUES #53): Organisation's own view.
        cy.contains('article h2', /^Acme Industrial$/).should('be.visible');
        cy.get('[aria-label="Go to parent"]').first().click();
        card('Acme Industrial').should('contain', 'descendants');
        openDetails('Acme Industrial').contains('button', /^Node Tools$/i).click();
        card('Acme Industrial').parent().contains('button', /^Delete/).should('exist');
    });

    it('deleting Organisation drops everyone under it from ACT AS, across a reload (C7 #12)', () => {
        actAs('Dana Okafor');
        openPath(['My Maintenance App']);
        openDetails('Organisation').contains('button', /^Node Tools$/i).click();
        card('Organisation').parent().contains('button', /^Delete/).click();
        badge().should('have.text', 'Local user');

        snackbarGone();
        cy.reload();
        cy.window({ timeout: 30000 }).should('have.property', '__syncStatus');
        badge().should('have.text', 'Local user').click();
        switcher().should('contain', 'No people yet').find('button').should('not.exist');
    });

    it('Undo of the Organisation delete brings its people back', () => {
        actAs('Dana Okafor');
        openPath(['My Maintenance App']);
        openDetails('Organisation').contains('button', /^Node Tools$/i).click();
        card('Organisation').parent().contains('button', /^Delete/).click();
        badge().should('have.text', 'Local user');
        cy.get('[role="status"]').contains('button', 'Undo').click();
        badge().should('have.text', 'Dana Okafor');
    });
});
