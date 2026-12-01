/**
 * People slice — per-person view state (TEST-PLAN-people-slice C6).
 *
 * Open/closed cards and field details belong to the acting person: switching
 * swaps the arrangement in place, and it survives a reload.
 */

import { visitWithPeople, openPath, actAs, badge, switcher, card, fieldValue } from '../support/people';

const expanded = (name: string) => card(name).find('[aria-label="Collapse details"], [aria-label="Expand details"]').first();

describe('people: per-person view state', () => {
    beforeEach(() => visitWithPeople({ tree: true }));

    it('keeps each person’s open cards to themselves, across a reload', () => {
        actAs('Dana Okafor');
        openPath(['Workshop & Utilities']);
        cy.expandCard('Air Compressor');
        cy.expandCard('Backup Generator');
        card('Air Compressor').parent().find('[aria-label="Expand field details"]').first().click();
        cy.get('[aria-label="Collapse field details"]').should('have.length', 1);

        actAs('Sam Lindqvist');
        expanded('Air Compressor').should('have.attr', 'aria-expanded', 'false');
        expanded('Backup Generator').should('have.attr', 'aria-expanded', 'false');
        cy.get('[aria-label="Collapse field details"]').should('not.exist');
        cy.expandCard('Workshop & Utilities');

        actAs('Dana Okafor');
        expanded('Air Compressor').should('have.attr', 'aria-expanded', 'true');
        expanded('Backup Generator').should('have.attr', 'aria-expanded', 'true');
        expanded('Workshop & Utilities').should('have.attr', 'aria-expanded', 'false');
        cy.get('[aria-label="Collapse field details"]').should('have.length', 1);

        cy.reload();
        cy.window({ timeout: 30000 }).should('have.property', '__syncStatus');
        openPath(['Workshop & Utilities']);
        expanded('Air Compressor').should('have.attr', 'aria-expanded', 'true');
        expanded('Backup Generator').should('have.attr', 'aria-expanded', 'true');
    });

    it('offers no way back to Local user once a person is chosen', () => {
        actAs('Dana Okafor');
        badge().click();
        switcher().should('not.contain', 'Local user');
    });

    it('drops an edit in progress when the person switches', () => {
        actAs('Dana Okafor');
        openPath(['Workshop & Utilities']);
        cy.expandCard('Air Compressor');
        fieldValue('Filter Part Number').should('have.text', 'AF-2251').dblclick();
        cy.focused().should('match', 'input, textarea').clear().type('MIDEDIT');
        badge().click();
        switcher().contains('button', 'Sam Lindqvist').click();
        actAs('Dana Okafor');
        cy.expandCard('Air Compressor');
        fieldValue('Filter Part Number').should('have.text', 'AF-2251');
    });
});
