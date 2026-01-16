import { APP_CONFIG } from '../app/app-tokens';
import { DEFAULT_DESIGN_CONFIG } from '@sw-code/urbo-core';

export const baseEnvironment = {
  production: false,
  appName: APP_CONFIG.name,
  cityName: APP_CONFIG.city,
  searchApiKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOm51bGwsImFwaUtleVVpZCI6ImI0ZTAxMWQ0LTcxNzItNGZjOC1hMTBlLWU1NDVjZDUzNjI2NCIsInNlYXJjaFJ1bGVzIjp7IioiOnsiZmlsdGVyIjoidGVuYW50SWRlbnRpZmllciA9IHNvZXN0IEFORCB2aXNpYmxlID0gdHJ1ZSJ9fX0.2ZveHjf9APmB_4K35Wg_clFF1Gwcos8msBv1CCFRZCU',
  darkmodeSigningImage: 'assets/signing/dark_swcode.svg',
  lightmodeSigningImage: 'assets/signing/light_swcode.svg',
  matomo: {
    url: 'https://analytics.swcode.io',
    siteId: '11',
    jsErrorTrackingEnabled: true,
  },
  map: {
    marker: {
      color: DEFAULT_DESIGN_CONFIG.light?.colors?.foreground?.main ?? '#000',
      scale: 0.6,
    },
    antialias: true,
    pixelRatio: window.devicePixelRatio || 1,
    styleUrlDark: `assets/map/custom-dark-theme-map-styles.json`,
    styleUrlLight: `assets/map/custom-light-theme-map-styles.json`,
    center: [8.106895712575383, 51.57181784705937] as [number, number],
    zoom: 14,
  },
  featureHelp: {
    appName: APP_CONFIG.name,
    phoneNumbers: {
      mainNumber: '02921 / 103-0',
      secondaryNumber: '02921 / 103-2127',
      appSupportNumber: '02921 / 103 - 1010',
    },
    address: {
      street: 'Marktstraße 20a',
      coordinates: {
        latitude: 51.57045,
        longitude: 8.10547,
      },
    },
    email: 'app@soest.de',
    cityInfo: {
      cityName: 'Soest',
      officeName: 'Bürgerbüro Soest',
      supportCenterName: 'stadtLABOR Soest',
      supportCenterHours: {
        en: 'Every Wednesday from 2 to 6 PM',
        de: 'Jeden Mittwoch von 14-18 Uhr',
      },
    },
  },
  links: {
    general: {
      iosStoreUrl: 'https://apps.apple.com/lu/app/soestapp/id6476777998',
      androidStoreUrl: 'https://play.google.com/store/apps/details?id=de.soest.urbo.app',
    },
    module: {
      featureCitizenParticipation: {
        urbanDevelopmentUrl:
          'https://beteiligung.nrw.de/portal/soest/beteiligung/themen?status=NA&format=Bauleitplan',
        defectIdeasReportUrl: 'https://beteiligung.nrw.de/portal/soest/beteiligung/themen/1001823',
      },
      featureLegal: {
        privacyPolicyUrl: 'https://swcode.io/datenschutzerklaerung-soest-app',
        legalNoticeUrl: 'https://www.soest.de/impressum-soest-app',
        licenseSections: [
          {
            titleDe: 'Roboto Flex Schriftart',
            titleEn: 'Roboto Flex Font',
            textDe:
              'Roboto Flex Schriftart wird unter der <a href="https://openfontlicense.org/open-font-license-official-text/" target="_blank" style="color: var(--Main-Foreground-Link);">SIL Open Font License (OFL) Version 1.1</a> verwendet.',
            textEn:
              'Roboto Flex font is used under the <a href="https://scripts.sil.org/cms/scripts/page.php?site_id=nrsi&id=OFL" target="_blank" style="color: var(--Main-Foreground-Link);">SIL Open Font License (OFL) Version 1.1</a>.',
          },
          {
            titleDe: 'Material Icons',
            titleEn: 'Material Icons',
            textDe:
              'Material Icons werden unter der <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" style="color: var(--Main-Foreground-Link);">Apache License 2.0</a> verwendet.',
            textEn:
              'Material Icons are used under the <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" style="color: var(--Main-Foreground-Link);">Apache License 2.0</a>.',
          },
        ],
      },
      featureWaste: {
        esgIosStoreUrl: 'https://apps.apple.com/de/app/abfall-app-kreis-soest/id1673679569',
        esgAndroidStoreUrl:
          'https://play.google.com/store/apps/details?id=com.devlabor.mobile.deponie.soest&hl=gsw&gl=US&pli=1',
        esgWebUrl: 'https://www.esg-soest.de/soest',
      },
    },
  },
  externalPollUrl: 'https://beteiligung.nrw.de/portal/soest/beteiligung/themen/1015090',
};
