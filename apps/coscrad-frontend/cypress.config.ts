import { defineConfig } from 'cypress';
import { nxComponentTestingPreset } from '@nx/react/plugins/component-testing';

export default defineConfig({
    component: {
        ...nxComponentTestingPreset(__filename, {
            bundler: 'webpack',
        }),
        // Please ensure you use `cy.origin()` when navigating between domains and remove this option.
        // See https://docs.cypress.io/app/references/migration-guide#Changes-to-cyorigin
        injectDocumentDomain: true,
        // Cypress 14+ defaults justInTimeCompile to true (webpack only), which can
        // intermittently run 0 tests in CI. Remove this line to opt back in.
        justInTimeCompile: false,
    },
});
