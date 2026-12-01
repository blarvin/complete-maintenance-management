/**
 * People slice — create from Type Of (TEST-PLAN-people-slice C4).
 *
 * The create row offers the Type Of values already used among the children
 * ("Here") above the kinds, defaults to the most used, and a typed create
 * mints the right kind with Type Of filled in.
 */

import { ORG, ROLES, MECH, visitWithPeople, openPath, badge, switcher, editText, fieldValue } from '../support/people';

const select = () => cy.get('select:visible').last();
const createButton = () => cy.get('button:visible').filter((_, b) => /^(\+ Add|Create New)/.test(b.textContent ?? '')).last();
const selected = () => select().find('option:selected');

describe('people: create from Type Of', () => {
    beforeEach(() => visitWithPeople({ tree: true }));

    it('offers Staff among the crew, relabels with the choice, and creates a Person', () => {
        openPath(MECH);
        createButton().should('have.text', '+ Add Staff');
        selected().should('have.text', 'Staff');
        select().find('optgroup').then(($g) => {
            expect($g.eq(0).attr('label')).to.equal('Here');
            expect([...$g.eq(0).find('option')].map((o) => o.textContent)).to.deep.equal(['Staff']);
            expect($g.eq(1).attr('label')).to.equal('Kinds');
            expect([...$g.eq(1).find('option')].map((o) => o.textContent)).to.include.members(['Node', 'Organization', 'Person']);
        });

        select().select('Node');
        createButton().should('have.text', '+ Add Sub-Asset');
        select().select('Person');
        createButton().should('have.text', '+ Add Person');
        select().select('Staff');
        createButton().should('have.text', '+ Add Staff').click();
        cy.get('input[aria-label="Node name"]').type('Jordan Test');
        cy.contains('button', /^Create$/).click();

        cy.get('[aria-label="Open Jordan Test"]').click();
        cy.expandCard('Jordan Test');
        fieldValue('Type Of').should('have.text', 'Staff');
        cy.contains('label', 'Description:').should('exist');
        cy.contains('label', 'Tags:').should('exist');
        badge().click();
        switcher().should('contain', 'Jordan Test');
    });

    it('defaults to Role under Roles, and a Role is not a person', () => {
        openPath(ROLES);
        createButton().should('have.text', '+ Add Role').click();
        cy.get('input[aria-label="Node name"]').type('Inspector');
        cy.contains('button', /^Create$/).click();
        cy.get('[aria-label="Open Inspector"]').click();
        cy.expandCard('Inspector');
        fieldValue('Type Of').should('have.text', 'Role');
        badge().click();
        switcher().should('not.contain', 'Inspector');
    });

    it('learns a new type, ignoring case and spaces, and defaults to the most used', () => {
        const typed = (name: string, typeOf: string) => {
            openPath(ORG);
            select().select('Node');
            createButton().click();
            cy.get('input[aria-label="Node name"]').type(name);
            cy.contains('button', /^Create$/).click();
            cy.get(`[aria-label="Open ${name}"]`).click();
            cy.expandCard(name);
            editText('Type Of', typeOf);
        };
        typed('Board', 'Committee');
        openPath(ORG);
        select().find('optgroup[label="Here"] option').should('contain', 'Committee');
        typed('Panel', 'committee ');
        openPath(ORG);
        select().find('optgroup[label="Here"] option').filter((_, o) => /committee/i.test(o.textContent ?? '')).should('have.length', 1);
        createButton().should('have.text', '+ Add Committee');
    });

    it('keeps the plain defaults where nothing is typed, and Cancel creates nothing', () => {
        createButton().should('have.text', 'Create New Asset');
        openPath(['Workshop & Utilities', 'Air Compressor']);
        createButton().should('have.text', '+ Add Sub-Asset');

        openPath(MECH);
        createButton().click();
        cy.get('input[aria-label="Node name"]').type('Should Not Exist');
        cy.contains('button', /^Cancel$/).click();
        cy.contains('Should Not Exist').should('not.exist');
    });
});
