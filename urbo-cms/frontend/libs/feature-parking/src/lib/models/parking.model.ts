/* eslint @typescript-eslint/naming-convention : 0 */
import { OpeningHoursMap, SpecialOpeningHoursMap } from '@sw-code/urbo-cms-core';

export interface LocalizedText {
  value: string;
  language: string;
}

export class Parking {
  id: string;
  name: string;
  displayName: string;
  parkingType: ParkingType;
  status: ParkingStatus;
  coordinates: Coordinates;
  openingHours: OpeningHoursMap | undefined;
  specialOpeningHours?: SpecialOpeningHoursMap;
  parkingCapacity?: ParkingCapacity;
  address: ParkingAddress;
  description: LocalizedText[];
  priceDescription: LocalizedText[];
  maximumAllowedHeight?: string | null;
  accessibleTotalSpots?: number | null;
  smart: boolean;

  constructor(options: ParkingOptions) {
    this.id = options.id;
    this.name = options.name;
    this.status = options.status;
    this.coordinates = options.coordinates;
    this.openingHours = options.openingHours;
    this.specialOpeningHours = options.specialOpeningHours;
    this.parkingCapacity = options.parkingCapacity;
    this.address = options.address;
    this.description = options.description;
    this.priceDescription = options.priceDescription;
    this.maximumAllowedHeight = options.maximumAllowedHeight;
    this.smart = options.smart;
    this.accessibleTotalSpots = options.accessibleTotalSpots;

    this.displayName = options.displayName;
    this.parkingType = options.parkingType;
  }
}

interface ParkingAddress {
  street: string;
  postalCode: string;
  city: string;
}

export type ParkingType = 'GARAGE' | 'PARKING_HOUSE' | 'UNDERGROUND' | 'PARKING_SPOT';

export enum ParkingStatus {
  OPEN = 'OFFEN',
  CLOSED = 'GESCHLOSSEN',
  UNKNOWN = 'UNBEKANNT',
  DISTURBANCE = 'STÖRUNG',
  NO_GUIDANCE_SYSTEM = 'KEIN LEITSYSTEM',
}

export type Coordinates = { lat: number; long: number };

interface ParkingOptions {
  id: string;
  name: string;
  status: ParkingStatus;
  coordinates: Coordinates;
  openingHours: OpeningHoursMap | undefined;
  specialOpeningHours?: SpecialOpeningHoursMap;
  parkingCapacity?: ParkingCapacity;
  address: ParkingAddress;
  description: LocalizedText[];
  priceDescription: LocalizedText[];
  maximumAllowedHeight?: string | null;
  displayName: string;
  parkingType: ParkingType;
  smart: boolean;
  accessibleTotalSpots?: number | null;
}

interface ParkingCapacity {
  total: number;
  remaining: number;
}
