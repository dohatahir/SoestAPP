/* eslint @typescript-eslint/naming-convention : 0 */

import {
  Category,
  ColorConfig,
  CustomIcon,
  DateRange,
  getCurrentDayOfWeek,
  GroupCategory,
  Localization,
  ModuleInfo,
  OpeningHoursMap,
  PerTheme,
  Poi,
  PoiCategory,
  SpecialOpeningHoursMap,
  StorageKeyType,
} from '@sw-code/urbo-core';
import { ParkingPageComponent } from '../pages/parking-page.component';
import { ParkingDetailsPageComponent } from '../pages/parking-details/parking-details-page.component';
import {
  buildStatusTranslationKey,
  determineBadgeStatus,
  resolveStatusKeySuffix,
} from '../shared/util/parking-status.util';
import { BadgeStatus } from './badge-status.enum';

export class Parking {
  id: string;
  name: string;
  displayName: string;
  parkingType: ParkingType;
  status: ParkingStatus;
  coordinates: Coordinates;
  openingHours: OpeningHoursMap;
  specialOpeningHours?: SpecialOpeningHoursMap;
  parkingCapacityRemaining: number | null;
  address: ParkingAddress;
  maximumAllowedHeight?: string | null;
  priceDescription: Localization[];
  description: Localization[];
  specialCapacity: SpecialCapacities | null;
  smart: boolean;

  constructor(options: ParkingOptions) {
    this.id = options.id;
    this.name = options.name;
    this.status = options.status;
    this.coordinates = options.coordinates;
    this.openingHours = options.openingHours;
    this.specialOpeningHours = options.specialOpeningHours;
    this.parkingCapacityRemaining = options.parkingCapacityRemaining;
    this.address = options.address;
    this.maximumAllowedHeight = options.maximumAllowedHeight;
    this.priceDescription = options.priceDescription;
    this.description = options.description;
    this.displayName = options.displayName;
    this.parkingType = options.parkingType;
    this.smart = options.smart;
    this.specialCapacity = options.specialCapacity;
  }

  get currentDayOpeningHours(): DateRange {
    const todayKey = new Date().toISOString().split('T')[0];
    const special = this.specialOpeningHours?.[todayKey];
    return special
      ? { from: special.from, to: special.to }
      : this.openingHours[getCurrentDayOfWeek()];
  }

  get openAllDay(): boolean {
    const todayHours = this.currentDayOpeningHours;
    return todayHours.from === '00:00:00' && todayHours.to === '23:59:00';
  }

  get openAllWeek(): boolean {
    const today = new Date();

    const dayOfWeek = today.getDay();
    const diffToMonday = (dayOfWeek + 6) % 7;
    const startOfWeek = new Date(today);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(today.getDate() - diffToMonday);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    if (this.specialOpeningHours) {
      for (const dateKey in this.specialOpeningHours) {
        const specialDate = new Date(dateKey);
        if (specialDate >= startOfWeek && specialDate <= endOfWeek) {
          return false;
        }
      }
    }

    const todayHours = this.currentDayOpeningHours;
    return todayHours.from === '00:00:00' && todayHours.to === '23:59:00';
  }

  static createPoiCategory(parking: Parking, theme: ColorConfig): PoiCategory {
    return PoiCategory.of(
      'parking',
      '',
      [
        {
          value: 'Parking',
          language: 'EN',
        },
        {
          value: 'Parken',
          language: 'DE',
        },
      ],
      StorageKeyType.CORE_MAP,
      Parking.getStatusBackgroundColor(parking, theme),
      new CustomIcon(
        'local_parking',
        Parking.getStatusBackgroundColor(parking, theme),
        Parking.getStatusBackgroundColor(parking, theme),
      ),
    );
  }

  static createCategory(moduleInfo: ModuleInfo, color: PerTheme<string>): Category {
    const parkingGroupCategory = new GroupCategory(
      'parking',
      [
        { value: 'Parking', language: 'EN' },
        { value: 'Parken', language: 'DE' },
      ],
      StorageKeyType.CORE_MAP,
      new CustomIcon('local_parking', color.light, color.dark),
    );

    return Category.of({
      id: 'parking',
      moduleInfo,
      sourceCategories: [],
      customIcon: new CustomIcon('local_parking', color.light, color.dark),
      localizedNames: [
        { value: 'Parking', language: 'EN' },
        { value: 'Parken', language: 'DE' },
      ],
      storageKeyType: StorageKeyType.CORE_MAP,
      groupCategory: parkingGroupCategory,
      dashboardComponent: ParkingPageComponent,
      detailsComponent: ParkingDetailsPageComponent,
    });
  }

  static createPoi(parking: Parking, moduleInfo: ModuleInfo, theme: ColorConfig): Poi {
    return new Poi({
      id: parking.id,
      name: parking.name,
      description: '',
      images: [],
      translatableName: Parking.getParkingTitleKey(parking),
      url: '',
      location: {
        city: 'Soest',
        postalCode: '59494',
        street: '',
        coordinates: {
          latitude: parking.coordinates.lat,
          longitude: parking.coordinates.long,
        },
      },
      contactPoint: {
        email: '',
        phone: '',
        contactPerson: '',
      },
      dateModified: '',
      categories: [Parking.createPoiCategory(parking, theme)],

      modulePath: moduleInfo.baseRoutingPath,
    });
  }

  static getParkingTitleKey(parking: Parking): {
    key: string;
    params?: Record<string, number | null>;
  } {
    if (!parking.smart) {
      return { key: 'feature_parking.dashboard.empty' };
    }

    const status = determineBadgeStatus(parking.parkingCapacityRemaining, parking.status);
    const spots = parking.parkingCapacityRemaining;

    const suffix = resolveStatusKeySuffix(status, spots);
    return buildStatusTranslationKey(suffix, spots);
  }

  static getStatusBackgroundColor(parking: Parking, theme: ColorConfig): string | undefined {
    if (!parking.smart) {
      return undefined;
    }

    const status = determineBadgeStatus(parking.parkingCapacityRemaining, parking.status);
    if (
      status === BadgeStatus.Unknown ||
      status === BadgeStatus.Closed ||
      status === BadgeStatus.Disturbance
    ) {
      return theme?.accent?.orange;
    } else {
      return theme?.accent?.teal;
    }
  }
}

interface ParkingAddress {
  street: string;
  postalCode: string;
  city: string;
}

export type ParkingType = 'GARAGE' | 'PARKING_HOUSE' | 'UNDERGROUND' | 'PARKING_SPOT';

export enum ParkingStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  UNKNOWN = 'UNKNOWN',
  DISTURBANCE = 'DISTURBANCE',
}

export type Coordinates = { lat: number; long: number };

export interface SpecialCapacities {
  eCharging: number | null;
  accessible: number | null;
  family: number | null;
}

export interface SpecialCapacityMeta {
  key: keyof SpecialCapacities;
  labelKey: string;
  icon: string;
}

export class ParkingWithDistance {
  constructor(
    public area: Parking,
    public distance?: number,
  ) {}

  get parkingIcon(): string {
    switch (this.area.parkingType) {
      case 'GARAGE':
      case 'UNDERGROUND':
        return 'house_siding';
      case 'PARKING_SPOT':
        return 'local_parking';
      default:
        return 'local_parking';
    }
  }

  get parkingTypeTranslationKey(): string {
    switch (this.area.parkingType) {
      case 'PARKING_SPOT':
        return 'feature_parking.dashboard.parking_spot';
      case 'GARAGE':
        return 'feature_parking.dashboard.parking_house';
      case 'UNDERGROUND':
        return 'feature_parking.dashboard.underground_car_park';
      default:
        return 'feature_parking.dashboard.parking_spot';
    }
  }

  getLocalizedPriceLines(lang: string): { label: string; price: string }[] {
    const desc = this.area.priceDescription.find((d) => d.language === lang.toUpperCase());
    if (!desc) {
      return [];
    }

    return desc.value.split(/,\s+/).map((entry) => {
      const idx = entry.indexOf(':');
      if (idx === -1) {
        return { label: entry.trim(), price: '' };
      }
      const label = entry.slice(0, idx).trim();
      const price = entry.slice(idx + 1).trim();
      return { label, price };
    });
  }

  getLocalizedDescription(lang: string): string {
    const desc = this.area.description.find(
      (description) => description.language === lang.toUpperCase(),
    );
    if (!desc) {
      return '';
    }

    return desc.value;
  }
}

export type ParkingAreaCategory =
  | 'favorite'
  | 'free'
  | 'close'
  | 'further'
  | 'notAvailable'
  | 'additional'
  | 'status_unknown'
  | 'occupied';

interface ParkingOptions {
  id: string;
  name: string;
  status: ParkingStatus;
  coordinates: Coordinates;
  openingHours: OpeningHoursMap;
  specialOpeningHours?: SpecialOpeningHoursMap;
  parkingCapacityRemaining: number | null;
  address: ParkingAddress;
  maximumAllowedHeight?: string | null;
  priceDescription: Localization[];
  description: Localization[];
  displayName: string;
  parkingType: ParkingType;
  smart: boolean;
  specialCapacity: SpecialCapacities | null;
}
