import { differenceInMilliseconds, isAfter, parse } from 'date-fns';
import { ParkingStatus, SpecialCapacityMeta } from '../../models/parking.model';
import { BadgeStatus } from '../../models/badge-status.enum';

export function determineBadgeStatus(capacity: number | null, status: ParkingStatus): BadgeStatus {
  if (status === 'CLOSED') {
    return BadgeStatus.Closed;
  }

  if (capacity !== null && capacity < 0) {
    return BadgeStatus.Disturbance;
  }

  if (status === 'UNKNOWN') {
    return BadgeStatus.Unknown;
  }

  if (status === 'DISTURBANCE') {
    return BadgeStatus.Disturbance;
  }

  return capacity !== null && capacity < 5
    ? BadgeStatus.LowCapacity
    : BadgeStatus.HighCapacityAvailable;
}

export function willCloseSoon(toTime: string, now: Date = new Date()): boolean {
  if (!toTime) {
    return false;
  }

  const timeParts = toTime.split(':');
  let closingTime: Date;

  if (timeParts.length === 2) {
    closingTime = parse(toTime, 'HH:mm', now);
  } else if (timeParts.length === 3) {
    closingTime = parse(toTime, 'HH:mm:ss', now);
  } else {
    return false;
  }

  if (isAfter(now, closingTime)) {
    return false;
  }

  const diffMs = differenceInMilliseconds(closingTime, now);
  return diffMs <= 3600000;
}

export function determineStatusBackgroundClasses(
  smart: boolean,
  status: BadgeStatus,
): Record<string, boolean> {
  return {
    'badge-unknown': !smart || status === BadgeStatus.Unknown || status === BadgeStatus.Disturbance,
    'badge-negative':
      (status === BadgeStatus.LowCapacity || status === BadgeStatus.Closed) && smart,
    'badge-high': status === BadgeStatus.HighCapacityAvailable,
  };
}

export const SPECIAL_CAPACITY_META: SpecialCapacityMeta[] = [
  {
    key: 'accessible',
    labelKey: 'feature_parking.details_page.accessible',
    icon: 'accessible_forward',
  },
  {
    key: 'eCharging',
    labelKey: 'feature_parking.details_page.e_charging',
    icon: 'electrical_services',
  },
  {
    key: 'family',
    labelKey: 'feature_parking.details_page.family',
    icon: 'family_restroom',
  },
];

export function resolveStatusKeySuffix(status: BadgeStatus, spots: number | null): string {
  if (status === BadgeStatus.Closed) {
    return 'closed';
  }

  if (status === BadgeStatus.HighCapacityAvailable || status === BadgeStatus.LowCapacity) {
    return 'available_spots';
  }

  if (status === BadgeStatus.Disturbance) {
    return 'unknown';
  }

  if (spots === 0) {
    return 'occupied';
  }

  return 'unknown';
}

export function buildStatusTranslationKey(
  suffix: string,
  spots: number | null,
): { key: string; params?: Record<string, number | null> } {
  const key = `feature_parking.dashboard.${suffix}`;

  const needsSpots = ['closed', 'available_spots'].includes(suffix);

  if (needsSpots) {
    return {
      key,
      params: { spots },
    };
  }

  return { key };
}
