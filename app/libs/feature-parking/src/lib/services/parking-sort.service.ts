import { Injectable } from '@angular/core';
import { ParkingAreaCategory, ParkingStatus, ParkingWithDistance } from '../models/parking.model';

@Injectable()
export class ParkingSortService {
  categorizeParkingAreas(
    parkingAreas: ParkingWithDistance[],
    favorites: Set<string>,
  ): Map<ParkingAreaCategory, ParkingWithDistance[]> {
    this.sortParkingAreasBeforeCategorization(parkingAreas);

    const categorizedParkingAreas = new Map<ParkingAreaCategory, ParkingWithDistance[]>();
    const categorizedAreas: Record<ParkingAreaCategory, ParkingWithDistance[]> = {
      favorite: [],
      close: [],
      further: [],
      free: [],
      notAvailable: [],
      additional: [],
      status_unknown: [],
      occupied: [],
    };

    parkingAreas.forEach((area) => {
      if (favorites.has(area.area.id)) {
        categorizedAreas.favorite.push(area);
      } else if (this.isStatusUnknown(area)) {
        categorizedAreas.status_unknown.push(area);
      } else if (this.isNonLiveArea(area)) {
        categorizedAreas.additional.push(area);
      } else if (this.isOccupied(area)) {
        categorizedAreas.occupied.push(area);
      } else if (!this.isAvailableArea(area)) {
        categorizedAreas.notAvailable.push(area);
      }
    });

    const availableAreas = parkingAreas.filter(
      (area) => this.isAvailableArea(area) && !favorites.has(area.area.id),
    );

    if (availableAreas.some((area) => area.distance !== undefined)) {
      availableAreas.forEach((area, index) => {
        if (index < 2) {
          categorizedAreas.close.push(area);
        } else if (index >= 2 && index < 4) {
          categorizedAreas.further.push(area);
        } else {
          categorizedAreas.free.push(area);
        }
      });
    } else {
      availableAreas.forEach((area) => categorizedAreas.free.push(area));
    }

    Object.entries(categorizedAreas).forEach(([category, areas]) => {
      categorizedParkingAreas.set(category as ParkingAreaCategory, areas);
    });

    return categorizedParkingAreas;
  }

  private isAvailableArea(parkingWithDistance: ParkingWithDistance): boolean {
    const openingHours = parkingWithDistance.area.currentDayOpeningHours;
    const isOpen = openingHours.from && openingHours.to;
    const capacity = parkingWithDistance.area.parkingCapacityRemaining;
    return (
      capacity !== null &&
      capacity > 0 &&
      parkingWithDistance.area.status === ParkingStatus.OPEN &&
      Boolean(isOpen)
    );
  }

  private isNonLiveArea(parkingWithDistance: ParkingWithDistance): boolean {
    return parkingWithDistance.area.parkingCapacityRemaining === null;
  }

  private isStatusUnknown(parkingWithDistance: ParkingWithDistance): boolean {
    if (parkingWithDistance.area.status === ParkingStatus.DISTURBANCE) {
      return true;
    } else
      return <boolean>(
        (parkingWithDistance.area.status === ParkingStatus.OPEN &&
          parkingWithDistance.area.parkingCapacityRemaining &&
          parkingWithDistance.area.parkingCapacityRemaining < 0)
      );
  }

  private isOccupied(parkingWithDistance: ParkingWithDistance): boolean {
    return parkingWithDistance.area.parkingCapacityRemaining === 0;
  }

  private sortParkingAreasBeforeCategorization(parkingAreas: ParkingWithDistance[]): void {
    parkingAreas.sort((a, b) => {
      if (a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      } else {
        const capacityA = a.area.parkingCapacityRemaining ?? 0;
        const capacityB = b.area.parkingCapacityRemaining ?? 0;
        return capacityB - capacityA;
      }
    });
  }
}
