Cypress.Commands.add('checkBackButtonAbsent', () => {
  cy.getBySel('back-button').should('not.exist');
  cy.getBySel('close-modal-back-button').should('not.exist');
});

Cypress.Commands.add('testBackNavigation', (expectedUrl: string) => {
  cy.getBySel('back-button').click();
  cy.url().should('include', expectedUrl);
});

Cypress.Commands.add('getBySel', (selector, ...args) => {
  return cy.get(`[data-test=${selector}]`, ...args);
});

Cypress.Commands.add('getBySelLike', (selector, ...args) => {
  return cy.get(`[data-test*=${selector}]`, ...args);
});

Cypress.Commands.add('mockCapacitorPermission', (plugin, permissionState, isNative, platform) => {
  cy.window().then((win: any) => {
    if (!win.Capacitor) {
      win.Capacitor = {
        isNativePlatform: () => isNative,
        getPlatform: () => platform,
        Plugins: {},
      };
    } else {
      win.Capacitor.isNativePlatform = () => isNative;
      win.Capacitor.getPlatform = () => platform;
      if (!win.Capacitor) {
        win.Capacitor = {};
      }
    }

    switch (plugin) {
      case 'Geolocation':
        win.Geolocation = {
          checkPermissions: cy.stub().resolves({ state: permissionState }),
          requestPermissions: cy.stub().resolves({ state: permissionState }),
          getCurrentPosition: cy.stub().resolves({
            coords: {
              latitude: 52.3676,
              longitude: 4.9041,
              accuracy: 10,
            },
          }),
        };
        break;
    }
  });
});
