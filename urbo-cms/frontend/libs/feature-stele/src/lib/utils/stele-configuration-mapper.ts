import { ContentPage, CreateSteleConfiguration, SteleConfiguration } from '../models/stele.model';

export class SteleConfigurationMapper {
  static buildCreatePayload(config: SteleConfiguration): CreateSteleConfiguration {
    return {
      name: config.name,
      displayOrientation: config.displayOrientation,
      ticker: config.ticker,
      screensaver: {
        slideDurationSeconds: config.screensaver.slideDurationSeconds,
        selections: config.screensaver.selections.map(({ folderId, takeCount }) => ({
          folderId,
          takeCount,
        })),
      },
      appearance: {
        logoTopRight: config.appearance.logoTopRight,
        backgroundImage: config.appearance.backgroundImage,
        sponsorLogos: config.appearance.sponsorLogos,
      },
      widgets: config.widgets.map((w) => ({
        geometry: w.geometry,
        position: w.position,
        type: w.type,
        filter: w.filter,
      })),
      contentPages: config.contentPages.map<ContentPage>((page) => ({
        id: page.id,
        position: page.position,
        type: page.type,
        pageTranslations: page.pageTranslations.map((t) => ({
          language: t.language,
          title: t.title,
          contentHtml: t.contentHtml,
        })),
      })),
    };
  }

  static buildUpdatePayload(config: SteleConfiguration): CreateSteleConfiguration {
    return this.buildCreatePayload(config);
  }
}
