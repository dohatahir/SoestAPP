import { FunfairContent, FunfairEvent } from '@sw-code/urbo-feature-funfair';

export const funfairEvents: FunfairEvent[] = [
  {
    id: 'opening',
    key: 'feature_funfair.events.opening',
    timeKeys: ['feature_funfair.events.opening.times.day-1'],
    longitude: 8.108389,
    latitude: 51.572246,
    address: 'Am Vreithof',
    startDate: new Date('2025-11-24T17:00'),
    endDate: new Date('2025-11-24T18:00'),
  },
  {
    id: 'stadtfuehrung',
    key: 'feature_funfair.events.stadtfuehrung',
    timeKeys: [
      'feature_funfair.events.stadtfuehrung.times.day-1',
      'feature_funfair.events.stadtfuehrung.times.day-2',
      'feature_funfair.events.stadtfuehrung.times.day-3',
    ],
    longitude: 8.108566,
    latitude: 51.573622,
    address: 'Teichsmühle',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'schnupperfuehrung',
    key: 'feature_funfair.events.schnupperfuehrung',
    timeKeys: [
      'feature_funfair.events.schnupperfuehrung.times.day-1',
      'feature_funfair.events.schnupperfuehrung.times.day-2',
      'feature_funfair.events.schnupperfuehrung.times.day-3',
    ],
    longitude: 8.108566,
    latitude: 51.573622,
    address: 'Teichsmühle',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'krippenbesichtigung',
    key: 'feature_funfair.events.krippenbesichtigung',
    timeKeys: ['feature_funfair.events.krippenbesichtigung.times.day-1'],
    address: 'St. Patrokli und in St. Petri',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'turmblaeser',
    key: 'feature_funfair.events.turmblaeser',
    timeKeys: [
      'feature_funfair.events.turmblaeser.times.day-1',
      'feature_funfair.events.turmblaeser.times.day-2',
      'feature_funfair.events.turmblaeser.times.day-3',
    ],
    longitude: 8.1071394,
    latitude: 51.5715005,
    address: 'Vom Turm der Petrikirche',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'kinder-adventsbaeckerei',
    key: 'feature_funfair.events.kinder-adventsbaeckerei',
    timeKeys: ['feature_funfair.events.kinder-adventsbaeckerei.times.day-1'],
    longitude: 8.1083013,
    latitude: 51.5718875,
    address: 'Domplatz',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'weihnachtsengel',
    key: 'feature_funfair.events.weihnachtsengel',
    timeKeys: ['feature_funfair.events.weihnachtsengel.times.day-1'],
    longitude: 8.1083013,
    latitude: 51.5718875,
    address: 'Domplatz (Kinder-Adventsbäckerei)',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'niklaus-legende',
    key: 'feature_funfair.events.niklaus-legende',
    timeKeys: ['feature_funfair.events.niklaus-legende.times.day-1'],
    longitude: 8.109659,
    latitude: 51.5713686,
    address: 'Nikolai-Kapelle',
    startDate: new Date('2025-12-06T14:30'),
    endDate: undefined,
  },
  {
    id: 'niklaus',
    key: 'feature_funfair.events.niklaus',
    timeKeys: ['feature_funfair.events.niklaus.times.day-1'],
    longitude: 8.1083013,
    latitude: 51.5718875,
    address: 'Domplatz (Kinder-Adventsbäckerei)',
    startDate: new Date('2025-12-06T16:00'),
    endDate: new Date('2025-12-06T17:00'),
  },
  {
    id: 'sternstundenhaus',
    key: 'feature_funfair.events.sternstundenhaus',
    timeKeys: ['feature_funfair.events.sternstundenhaus.times.day-1'],
    longitude: 8.1083013,
    latitude: 51.5718875,
    address: 'Domplatz (Sternstundenhaus)',
    startDate: undefined,
    endDate: undefined,
  },
  {
    id: 'weihnachtssingen',
    key: 'feature_funfair.events.weihnachtssingen',
    timeKeys: ['feature_funfair.events.weihnachtssingen.times.day-1'],
    longitude: 8.107116,
    latitude: 51.5718775,
    address: 'Petrikirchhof-Süd',
    startDate: new Date('2025-12-04T17:30'),
    endDate: undefined,
  },
  {
    id: 'turmbesteigung',
    key: 'feature_funfair.events.turmbesteigung',
    timeKeys: ['feature_funfair.events.turmbesteigung.times.day-1'],
    longitude: 8.1071394,
    latitude: 51.5715005,
    address: 'Petrikirchhof (Turm St. Petri)',
    startDate: undefined,
    endDate: undefined,
  },
];

export const funfairContentPages: FunfairContent = {
  contact: {
    title: 'feature_funfair.category.contact',
    route: 'contact',
    icon: 'info',
    content: [
      {
        title: 'feature_funfair.contact.title',
        description: 'feature_funfair.contact.description',
      },
    ],
  },
  flyer: {
    title: 'feature_funfair.category.flyer',
    subtitle: 'feature_funfair.flyer.description',
    route: 'flyer',
    icon: 'picture_as_pdf',
    content: [
      {
        title: 'feature_funfair.flyer.title',
        description: '',
        downloadUrl:
          'https://www.so-ist-soest.de/de-wAssets/docs/veranstaltungen/weihnachtsmarkt/2025_10_20_WMS_SWM2025_Programm_web.pdf',
      },
    ],
  },
  specials: {
    title: 'feature_funfair.category.specials',
    subtitle: 'feature_funfair.specials.subtitle',
    route: 'specials',
    icon: 'star_shine',
    content: [
      {
        title: 'feature_funfair.specials.claudia-lehmkuhl.title',
        description: 'feature_funfair.specials.claudia-lehmkuhl.description',
      },
      {
        title: 'feature_funfair.specials.sozialwerk-st-georg.title',
        description: 'feature_funfair.specials.sozialwerk-st-georg.description',
      },
      {
        title: 'feature_funfair.specials.clarenbach-schule.title',
        description: 'feature_funfair.specials.clarenbach-schule.description',
      },
      {
        title: 'feature_funfair.specials.aids-hilfe.title',
        description: 'feature_funfair.specials.aids-hilfe.description',
      },
      {
        title: 'feature_funfair.specials.beatrix-barnhusen.title',
        description: 'feature_funfair.specials.beatrix-barnhusen.description',
      },
      {
        title: 'feature_funfair.specials.hui-a-khoe.title',
        description: 'feature_funfair.specials.hui-a-khoe.description',
      },
      {
        title: 'feature_funfair.specials.von-vincke-schule.title',
        description: 'feature_funfair.specials.von-vincke-schule.description',
      },
      {
        title: 'feature_funfair.specials.heike-broemmelhaus.title',
        description: 'feature_funfair.specials.heike-broemmelhaus.description',
      },
      {
        title: 'feature_funfair.specials.aggi-doorenbos.title',
        description: 'feature_funfair.specials.aggi-doorenbos.description',
      },
      {
        title: 'feature_funfair.specials.frauke-wittmann.title',
        description: 'feature_funfair.specials.frauke-wittmann.description',
      },
      {
        title: 'feature_funfair.specials.tierheim-soest.title',
        description: 'feature_funfair.specials.tierheim-soest.description',
      },
      {
        title: 'feature_funfair.specials.flaschenglueck.title',
        description: 'feature_funfair.specials.flaschenglueck.description',
      },
      {
        title: 'feature_funfair.specials.schwolle-gmbh.title',
        description: 'feature_funfair.specials.schwolle-gmbh.description',
      },
      {
        title: 'feature_funfair.specials.manuela-krause.title',
        description: 'feature_funfair.specials.manuela-krause.description',
      },
      {
        title: 'feature_funfair.specials.christliches-hospiz.title',
        description: 'feature_funfair.specials.christliches-hospiz.description',
      },
      {
        title: 'feature_funfair.specials.georgia-ramon-gmbh-co-kg.title',
        description: 'feature_funfair.specials.georgia-ramon-gmbh-co-kg.description',
      },
      {
        title: 'feature_funfair.specials.ingwer-shoc-gmbh.title',
        description: 'feature_funfair.specials.ingwer-shoc-gmbh.description',
      },
    ],
  },
  arrival_stay: {
    title: 'feature_funfair.category.arrival_stay',
    route: 'arrival_stay',
    icon: 'directions_car',
    content: [
      {
        title: 'feature_funfair.arrival_stay.mit-der-bahn.title',
        description: 'feature_funfair.arrival_stay.mit-der-bahn.description',
        linkUrl: 'https://zuginfo.nrw',
      },
      {
        title: 'feature_funfair.arrival_stay.mit-dem-bus.title',
        description: 'feature_funfair.arrival_stay.mit-dem-bus.description',
      },
      {
        title: 'feature_funfair.arrival_stay.kontakt.title',
        description: 'feature_funfair.arrival_stay.kontakt.description',
      },
      {
        title: 'feature_funfair.arrival_stay.mit-dem-auto.title',
        description: 'feature_funfair.arrival_stay.mit-dem-auto.description',
      },
      {
        title: 'feature_funfair.arrival_stay.parken.title',
        description: 'feature_funfair.arrival_stay.parken.description',
      },
      {
        title: 'feature_funfair.arrival_stay.weitere-parkplaetze.title',
        description: 'feature_funfair.arrival_stay.weitere-parkplaetze.description',
      },
      {
        title: 'feature_funfair.arrival_stay.behindertenparkplaetze.title',
        description: 'feature_funfair.arrival_stay.behindertenparkplaetze.description',
      },
      {
        title: 'feature_funfair.arrival_stay.parken-fuer-reisebus.title',
        description: 'feature_funfair.arrival_stay.parken-fuer-reisebus.description',
        linkUrl:
          'https://www.so-ist-soest.de/de/veranstaltungen/winter/weihnachtsmarkt/sonderinfos.php#anchor_c4e4e129_Sie-haben-Fragen',
      },
      {
        title: 'feature_funfair.arrival_stay.oeffnungszeiten-der-parkhaeuser.title',
        description: 'feature_funfair.arrival_stay.oeffnungszeiten-der-parkhaeuser.description',
      },
    ],
  },
  livestream: {
    title: 'feature_funfair.category.livestream',
    route: 'livestream',
    icon: 'live_tv',
    content: [
      {
        title: 'feature_funfair.livestream.first_section.title',
        description: 'feature_funfair.livestream.first_section.content',
        linkUrl: 'https://www.so-ist-soest.de/de/webcams.php',
      },
    ],
  },
};
