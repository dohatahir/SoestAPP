import { API_IDS } from '../../common/api-ids';
import { APP_ROUTES } from '../../common/routes';

describe('Map Tab Accessibility and Functionality', () => {
  describe('Main Map Page Access and tab-bar navigation', () => {
    it('should access the main Map page', () => {
      const mapTab = APP_ROUTES.tabs.map.main;
      cy.visit(mapTab);
      cy.url().should('include', mapTab);
      cy.checkBackButtonAbsent();
    });
  });

  describe('Poi Details Access', () => {
    it('should access details for a specific POI using ID from fixture', () => {
      const mapPoiDetails = APP_ROUTES.tabs.map.details(API_IDS.POI_ID);

      cy.visit(mapPoiDetails);
      cy.url().should('include', mapPoiDetails);
      cy.testBackNavigation(APP_ROUTES.tabs.map.main);
    });
  });
});
