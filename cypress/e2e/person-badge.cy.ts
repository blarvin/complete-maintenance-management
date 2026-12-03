/**
 * People slice — the person badge at a phone's width (TEST-PLAN-people-slice C8).
 *
 * C8 #8: a long name truncates with an ellipsis in the badge, and reads in full
 * in the switcher. The ellipsis only renders on a block-level box holding the
 * text, which is what is asserted: a clipped line in a flex button shows none
 * (ISSUES #61).
 */

import { MECH, visitWithPeople, openPath, badge, switcher, actAs, rename } from '../support/people';

const LONG = 'Alexandria Montgomery-Featherstonehaugh Smith'; // 45 characters

describe('people: person badge', () => {
    beforeEach(() => visitWithPeople());

    it('truncates a long name with an ellipsis; the switcher shows it whole (C8 #8)', () => {
        openPath([...MECH, 'Sam Lindqvist']);
        rename('Sam Lindqvist', LONG);
        actAs(LONG);

        badge().contains(LONG).then(($name) => {
            const el = $name[0];
            const css = getComputedStyle(el);
            expect(css.display, 'name box is not a flex container').not.to.match(/flex/);
            expect(css.textOverflow).to.equal('ellipsis');
            expect(css.overflow).to.equal('hidden');
            expect(el.scrollWidth, 'the name is clipped').to.be.greaterThan(el.clientWidth);
        });
        badge().then(($b) => {
            expect($b[0].getBoundingClientRect().right).to.be.at.most(Cypress.config('viewportWidth'));
        });

        badge().click();
        switcher().contains('button', LONG).then(($o) => {
            expect($o[0].scrollWidth).to.be.at.most($o[0].clientWidth);
        });
    });
});
