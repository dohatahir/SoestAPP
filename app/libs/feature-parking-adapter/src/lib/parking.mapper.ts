import { inject, Injectable } from '@angular/core';
import {
  DayOfWeek,
  FeedItemLayoutType,
  ModuleInfo,
  OpeningHoursMap,
  SpecialOpeningHoursMap,
} from '@sw-code/urbo-core';
import {
  Parking,
  PARKING_CARD_COMPONENT,
  PARKING_FOR_YOU_CARD_COMPONENT,
  PARKING_MODULE_INFO,
  ParkingFeedItem,
  ParkingStatus,
  ParkingWithDistance,
  SpecialCapacities,
} from '@sw-code/urbo-feature-parking';
import {
  ParkingAreaResponseDto,
  ParkingOpeningHours,
  ParkingSpecialOpeningHoursResponse,
} from '@sw-code/urbo-backend-api';

@Injectable({ providedIn: 'root' })
export class ParkingMapper {
  private readonly parkingModuleInfo = inject<ModuleInfo>(PARKING_MODULE_INFO);
  private readonly cardComponent = inject(PARKING_CARD_COMPONENT);
  private readonly forYouComponent = inject(PARKING_FOR_YOU_CARD_COMPONENT);
  private readonly statusMap = {
    OPEN: ParkingStatus.OPEN,
    CLOSED: ParkingStatus.CLOSED,
    DISTURBANCE: ParkingStatus.DISTURBANCE,
    UNKNOWN: ParkingStatus.UNKNOWN,
  };

  mapToParking(parkingAreas: ParkingAreaResponseDto[]): Parking[] {
    return parkingAreas.map((area) => this.transformParkingAreaResponseToParking(area));
  }

  transformParkingAreaResponseToParking(area: ParkingAreaResponseDto): Parking {
    const {
      id,
      name,
      status,
      location,
      parkingCapacity,
      openingTimes,
      specialOpeningTimes,
      displayName,
      parkingType,
      priceDescription,
      description,
      maximumAllowedHeight,
    } = area;

    return new Parking({
      id,
      name,
      status: this.statusMap[status],
      coordinates: {
        lat: location.coordinates.latitude,
        long: location.coordinates.longitude,
      },
      openingHours: this.mapOpeningHours(openingTimes),
      specialOpeningHours: specialOpeningTimes
        ? this.mapSpecialOpeningHours(specialOpeningTimes)
        : undefined,
      parkingCapacityRemaining: parkingCapacity ? parkingCapacity.remaining : null,
      address: {
        street: location.address.street,
        postalCode: location.address.postalCode,
        city: location.address.city,
      },
      maximumAllowedHeight: maximumAllowedHeight ?? null,
      priceDescription,
      description,
      displayName,
      parkingType,
      smart: !!parkingCapacity,
      specialCapacity: area.accessibleTotalSpots
        ? this.mapSpecialCapacity(area.accessibleTotalSpots)
        : null,
    });
  }

  parkingToFeedItem(parking: ParkingWithDistance): ParkingFeedItem {
    return {
      id: parking.area.id,
      moduleId: this.parkingModuleInfo.id,
      moduleName: 'feature_parking.module_name',
      pluralModuleName: 'feature_parking.module_name',
      baseRoutePath: this.parkingModuleInfo.baseRoutingPath,
      icon: this.parkingModuleInfo.icon,
      title: parking.area.name,
      image: null,
      creationDate: new Date(),
      cardComponent: this.cardComponent,
      forYouComponent: this.forYouComponent,
      relevancy: this.parkingModuleInfo.relevancy,
      parkingWithDistance: parking,
      layoutType: FeedItemLayoutType.card,
    };
  }

  private mapOpeningHours(openingTimes: { [key: string]: ParkingOpeningHours }): OpeningHoursMap {
    return Object.values(DayOfWeek).reduce((acc, day) => {
      const hours = openingTimes[day];
      acc[day] = { from: hours?.from, to: hours?.to };
      return acc;
    }, {} as OpeningHoursMap);
  }

  private mapSpecialOpeningHours(
    specialOpeningTimes: ParkingSpecialOpeningHoursResponse[],
  ): SpecialOpeningHoursMap {
    const mappedSpecialOpeningHours: SpecialOpeningHoursMap = {};

    specialOpeningTimes.forEach(({ date, from, to, descriptions }) => {
      mappedSpecialOpeningHours[date] = {
        from: from ?? '',
        to: to ?? '',
        descriptions: descriptions ?? [],
      };
    });

    return mappedSpecialOpeningHours;
  }

  private mapSpecialCapacity(accessibleTotalSpots: number | null): SpecialCapacities {
    return {
      eCharging: null,
      accessible: accessibleTotalSpots,
      family: null,
    };
  }
}
