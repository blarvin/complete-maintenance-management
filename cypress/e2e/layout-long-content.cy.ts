/**
 * Layout contract — long content at phone width.
 *
 * Mints the dev stress fixture (`__mintStressTree()`: a 7-deep chain with long
 * titles, unbroken serials, part codes and a URL, and an over-wide field
 * label), walks to the bottom of the chain, and checks what the readability
 * pass promised:
 *
 * - nothing widens the page (no horizontal scroll),
 * - the header's ⋮ and chevron stay on-screen at full tap-target width,
 * - unbroken values wrap inside their cell instead of spilling past it,
 * - an over-wide label ellipsizes.
 *
 * Runs offline; selectors are aria-labels and visible text only.
 */

const TOP = 'Stress Test: Long Content And Deep Nesting';
const levelName = (depth: number): string =>
    depth === 1 ? TOP : `Level ${depth} Subassembly With A Fairly Long Descriptive Name`;

const TAP_TARGET_MIN = 44;

describe('long content at phone width', () => {
    beforeEach(() => {
        cy.viewport(411, 923);
        cy.freshVisit({ offline: true });
        cy.window().then(async (win) => {
            await (win as unknown as Record<string, () => Promise<string>>).__mintStressTree();
        });
        for (let depth = 1; depth <= 7; depth++) {
            cy.get(`[aria-label="Open ${levelName(depth)}"]`).click();
        }
        cy.contains('article', levelName(7)).find('[aria-label="Expand details"]').click();
        cy.contains('Serial Number').should('be.visible');
    });

    it('never scrolls sideways', () => {
        cy.document().then((doc) => {
            expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth);
        });
    });

    it('keeps the header buttons on-screen at full width', () => {
        cy.window().then((win) => {
            cy.contains('article', levelName(7))
                .find('[aria-label="Expand node details"], [aria-label="Collapse details"]')
                .should('have.length', 2)
                .each(($btn) => {
                    const r = $btn[0].getBoundingClientRect();
                    expect(r.right, 'inside the viewport').to.be.at.most(win.innerWidth);
                    expect(r.width, 'tap-target width').to.be.at.least(TAP_TARGET_MIN);
                });
        });
    });

    it('wraps unbroken values inside their cell', () => {
        for (const value of ['SN-AF2251XQ', 'PN-0000123456789', 'https://example.com/manuals']) {
            cy.contains('[role="button"], div', value)
                .last()
                .then(($el) => {
                    expect($el[0].scrollWidth, value).to.be.at.most($el[0].clientWidth + 1);
                });
        }
    });

    it('ellipsizes a label wider than the label column', () => {
        cy.contains('Manufacturer Recommended Lubrication Interval').then(($label) => {
            expect($label[0].scrollWidth).to.be.greaterThan($label[0].clientWidth);
            expect(getComputedStyle($label[0]).textOverflow).to.equal('ellipsis');
        });
    });
});
