import { Injectable } from '@angular/core';
import { LocalizedText, Parking, ParkingStatus } from '@sw-code/urbo-cms-feature-parking';
import {
  LocalizationDto,
  ParkingAreaResponseDto,
  ParkingOpeningHours,
  ParkingSpecialOpeningHoursResponse,
  UpdateParkingAreaOpeningTimesRequest,
  UpdateParkingAreaSpecialOpeningTimesRequest,
} from '@sw-code/urbo-cms-backend-api';
import {
  DayOfWeek,
  DEFAULT_OPENING_HOURS,
  OpeningHoursMap,
  SpecialOpeningHoursMap,
} from '@sw-code/urbo-cms-core';
import { isAfter, isEqual, parseISO, startOfDay } from 'date-fns';

@Injectable({ providedIn: 'root' })
export class ParkingMapper {
  mapToParking(parkingAreas: ParkingAreaResponseDto[]): Parking[] {
    return parkingAreas.map((area) => this.transformParkingAreaResponseToParking(area));
  }

  transformParkingAreaResponseToParking(area: ParkingAreaResponseDto): Parking {
    const areaIsSmart = !!area.parkingCapacity;
    return new Parking({
      id: area.id,
      name: area.name,
      status: this.mapStatus(area, areaIsSmart),
      coordinates: {
        lat: area.location.coordinates.latitude,
        long: area.location.coordinates.longitude,
      },
      openingHours:
        area.openingTimes && Object.keys(area.openingTimes).length > 0
          ? this.mapRegularOpeningHours(area.openingTimes)
          : undefined,
      specialOpeningHours: area.specialOpeningTimes
        ? this.mapSpecialOpeningHours(area.specialOpeningTimes)
        : undefined,
      parkingCapacity: area.parkingCapacity
        ? {
            total: area.parkingCapacity.total,
            remaining: area.parkingCapacity.remaining,
          }
        : undefined,
      address: {
        street: area.location.address.street,
        postalCode: area.location.address.postalCode,
        city: area.location.address.city,
      },
      description: this.mapLocalizations(area.description),
      priceDescription: this.mapLocalizations(area.priceDescription),
      maximumAllowedHeight: area.maximumAllowedHeight ?? null,
      smart: areaIsSmart,
      displayName: area.displayName,
      parkingType: area.parkingType,
      accessibleTotalSpots: area.accessibleTotalSpots ?? null,
    });
  }

  private mapLocalizations(localizations: LocalizationDto[]): LocalizedText[] {
    if (!localizations) return [];
    return localizations.map((loc) => ({
      value: loc.value,
      language: loc.language,
    }));
  }

  private mapRegularOpeningHours(
    openingTimes: Partial<Record<DayOfWeek, ParkingOpeningHours>>,
  ): OpeningHoursMap {
    const result: OpeningHoursMap = { ...DEFAULT_OPENING_HOURS };

    Object.values(DayOfWeek).forEach((day) => {
      const hours = openingTimes[day];

      if (hours) {
        result[day] = {
          from: this.normalizeTimeString(hours.from),
          to: this.normalizeTimeString(hours.to),
        };
      }
    });

    return result;
  }

  private mapSpecialOpeningHours(
    specialOpeningTimes: ParkingSpecialOpeningHoursResponse[],
  ): SpecialOpeningHoursMap {
    const mappedSpecialOpeningHours: SpecialOpeningHoursMap = {};
    const today = startOfDay(new Date());

    specialOpeningTimes
      .filter(({ date }) => {
        const parsedDate = startOfDay(parseISO(date));
        return isEqual(parsedDate, today) || isAfter(parsedDate, today);
      })
      .forEach(({ date, from, to, descriptions }) => {
        mappedSpecialOpeningHours[date] = {
          from: this.normalizeTimeString(from),
          to: this.normalizeTimeString(to),
          descriptions: descriptions,
        };
      });

    return mappedSpecialOpeningHours;
  }

  mapToUpdateParkingAreaOpeningTimesRequest(
    openingHours: OpeningHoursMap,
  ): UpdateParkingAreaOpeningTimesRequest {
    const mappedOpeningTimes: { [key: string]: ParkingOpeningHours } = {};

    Object.entries(openingHours).forEach(([day, { from, to }]) => {
      if (from || to) {
        mappedOpeningTimes[day] = { from, to };
      }
    });

    return { openingTimes: mappedOpeningTimes };
  }

  mapToUpdateSpecialParkingAreaOpeningTimesRequest(
    openingTimes: SpecialOpeningHoursMap,
  ): UpdateParkingAreaSpecialOpeningTimesRequest {
    const mappedSpecialOpeningTimes = Object.entries(openingTimes).map(
      ([date, { from, to, descriptions }]) => ({
        date,
        from,
        to,
        descriptions: descriptions,
      }),
    );

    return { specialOpeningTimes: mappedSpecialOpeningTimes };
  }

  private normalizeTimeString(time: string | null | undefined): string {
    if (!time) return '';
    const [hour, minute] = time.split(':');
    return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:00`;
  }

  private mapStatus(area: ParkingAreaResponseDto, isAreaSmart: boolean) {
    const statusMap = {
      OPEN: ParkingStatus.OPEN,
      CLOSED: ParkingStatus.CLOSED,
      DISTURBANCE: ParkingStatus.DISTURBANCE,
      UNKNOWN: ParkingStatus.UNKNOWN,
    };

    if (!isAreaSmart) {
      return ParkingStatus.NO_GUIDANCE_SYSTEM;
    } else {
      return statusMap[area.status] || ParkingStatus.UNKNOWN;
    }
  }
}
