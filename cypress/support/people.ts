/**
 * Shared steps for the People-slice specs (docs/TEST-PLAN-people-slice.csv).
 *
 * Selectors stay on aria-labels and visible text, per cypress/support/e2e.ts.
 * The roster is the dev fixture (`__mintDemoPeople()`, open in emulator mode):
 * Roles (Technician, Supervisor, Maintenance Manager, App Admin) and
 * Maintenance → Mechanical crew (Dana, Sam, Priya) / Electrical crew (Alex, Jo).
 */

export const ORG = ['My Maintenance App', 'Organisation'];
export const ROLES = [...ORG, 'Roles'];
export const MECH = [...ORG, 'Maintenance', 'Mechanical crew'];
export const ELEC = [...ORG, 'Maintenance', 'Electrical crew'];

/** freshVisit, then mint the demo people (the asset tree too when asked). */
export const visitWithPeople = (opts: { tree?: boolean } = {}) => {
    cy.freshVisit({ offline: true });
    cy.window().then(async (win) => {
        const w = win as unknown as Record<string, () => Promise<string>>;
        if (opts.tree) await w.__mintDemoTree();
        await w.__mintDemoPeople();
    });
    cy.get('[aria-label^="Acting as "]').should('be.visible');
};

/** Climb to ROOT: "Go to root" where offered, else one "Go to parent" at a time. */
export const goRoot = (): void => {
    // Wait for a view to render first: after a reload the app restores the
    // branch it was on (ISSUES #53), and an empty body would read as ROOT.
    cy.get('article h2', { timeout: 30000 }).should('exist');
    cy.get('body').then(($b) => {
        if ($b.find('[aria-label="Go to root"]').length) {
            cy.get('[aria-label="Go to root"]').first().click();
        } else if ($b.find('[aria-label="Go to parent"]').length) {
            cy.get('[aria-label="Go to parent"]').first().click();
            goRoot();
        }
    });
};

/** Re-root down a path of node names, starting from ROOT. */
export const openPath = (names: string[]) => {
    goRoot();
    names.forEach((n) => cy.get(`[aria-label="Open ${n}"]`).first().click());
    cy.contains('article h2', names[names.length - 1]).should('be.visible');
};

export const badge = () => cy.get('[aria-label^="Acting as "]');
export const switcher = () => cy.get('[role="dialog"][aria-label="Switch person"]');

/** Wait out any snackbar: it paints over the badge while shown (C8 #7). */
export const snackbarGone = () =>
    cy.get('[role="status"][aria-atomic="true"]', { timeout: 12000 }).should(($s) => expect($s.text().trim()).to.equal(''));

export const actAs = (name: string) => {
    snackbarGone();
    badge().click();
    switcher().contains('button', new RegExp(`^${esc(name)}$`)).click();
    switcher().should('not.exist');
    badge().should('have.text', name);
};

/** The article whose title is exactly `name`. */
export const card = (name: string) => cy.contains('article h2', new RegExp(`^${esc(name)}$`)).closest('article');

/** Open a node's details panel (Enter on the ellipsis opens it single-press). */
export const openDetails = (name: string) => {
    card(name).find('[aria-label="Expand node details"]').focus().trigger('keydown', { key: 'Enter' });
    card(name).find('[aria-label="Collapse node details"]').should('exist');
    return card(name).parent();
};

export const closeDetails = (name: string) => {
    card(name).find('[aria-label="Collapse node details"]').focus().trigger('keydown', { key: 'Enter' });
    card(name).find('[aria-label="Expand node details"]').should('exist');
};

export const rename = (from: string, to: string) => {
    card(from).find('h2').dblclick();
    cy.get('input[aria-label="Rename node"]').should('be.focused').clear().type(`${to}{enter}`);
    cy.contains('[role="status"]', 'Node renamed').should('be.visible');
};

/** The value cell of the nth field labelled `label` (0-based). */
export const fieldValue = (label: string, nth = 0) =>
    cy.get('label').filter((_, el) => el.textContent === `${label}:`).eq(nth).parent().find('div[role="button"], div[role="link"]').first();

/** Edit a text field by keyboard (Enter opens, Enter saves), as core-loop does. */
export const editText = (label: string, value: string) => {
    fieldValue(label).type('{enter}');
    cy.focused().should('match', 'input, textarea').clear().type(value, { delay: 40 });
    cy.focused().should('have.value', value).type('{enter}');
    cy.contains('[role="status"]', 'Field updated').should('be.visible');
    fieldValue(label).should('contain', value);
};

/** Expand a field's details and yield the text of its history band. */
export const fieldDetailsText = (label: string) => {
    cy.get('label').filter((_, el) => el.textContent === `${label}:`).first().parent()
        .find('[aria-label="Expand field details"]').click();
    return cy.get('label').filter((_, el) => el.textContent === `${label}:`).first().parent().parent().invoke('text');
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
