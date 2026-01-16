import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ParkingSortService } from './parking-sort.service';
import { createMockParkingWithDistance } from '../shared/testing/parking-test-utils';
import { ParkingStatus, ParkingWithDistance } from '../models/parking.model';

describe('ParkingSortService', () => {
  let service: ParkingSortService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ParkingSortService],
    });
    service = TestBed.inject(ParkingSortService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should correctly categorize parking areas based on status and favorites', () => {
    const favorites = new Set(['1', '3']);
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.OPEN, 20, 5),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 30, 10),
      createMockParkingWithDistance('3', ParkingStatus.CLOSED, 0),
      createMockParkingWithDistance('4', ParkingStatus.OPEN, 15, 15),
      createMockParkingWithDistance('5', ParkingStatus.OPEN, 50, 25),
      createMockParkingWithDistance('6', ParkingStatus.OPEN, 15, 30),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);
    expect(categorized.get('favorite')?.length).toEqual(2);
    expect(categorized.get('close')?.length).toEqual(2);
    expect(categorized.get('further')?.length).toEqual(2);
    expect(categorized.get('free')?.length).toEqual(0);
    expect(categorized.get('notAvailable')?.length).toEqual(0);
  });

  it('should properly categorize available areas by distance', () => {
    const favorites = new Set<string>();
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.OPEN, 10, 100),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 20, 50),
      createMockParkingWithDistance('3', ParkingStatus.OPEN, 30, 200),
      createMockParkingWithDistance('4', ParkingStatus.OPEN, 40, 25),
      createMockParkingWithDistance('5', ParkingStatus.OPEN, 50, 75),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.get('close')?.map((p) => p.area.id)).toEqual(['4', '2']);
    expect(categorized.get('further')?.map((p) => p.area.id)).toEqual(['5', '1']);
    expect(categorized.get('free')?.map((p) => p.area.id)).toEqual(['3']);
  });

  it('should categorize all available areas as free when distance is undefined', () => {
    const favorites = new Set<string>();
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.OPEN, 10),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 20),
      createMockParkingWithDistance('3', ParkingStatus.OPEN, 30),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.get('free')?.length).toEqual(3);
    expect(categorized.get('close')?.length).toEqual(0);
    expect(categorized.get('further')?.length).toEqual(0);
  });

  it('should categorize areas with unknown status correctly', () => {
    const favorites = new Set<string>();
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.DISTURBANCE, 10, 100),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, -5, 50),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.get('status_unknown')?.length).toEqual(2);
    expect(categorized.get('status_unknown')?.map((p) => p.area.id)).toContain('1');
    expect(categorized.get('status_unknown')?.map((p) => p.area.id)).toContain('2');
  });

  it('should categorize occupied areas correctly', () => {
    const favorites = new Set<string>();
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.OPEN, 0, 100),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 10, 50),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.get('occupied')?.length).toEqual(1);
    expect(categorized.get('occupied')?.[0].area.id).toEqual('1');
  });

  it('should prioritize favorites categorization over other categories', () => {
    const favorites = new Set(['1', '2']);
    const parkingAreas = [
      createMockParkingWithDistance('1', ParkingStatus.CLOSED, 0, 100),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 0, 50),
      createMockParkingWithDistance('3', ParkingStatus.OPEN, 20, 75),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.get('favorite')?.length).toEqual(2);
    expect(categorized.get('favorite')?.map((p) => p.area.id)).toContain('1');
    expect(categorized.get('favorite')?.map((p) => p.area.id)).toContain('2');
    expect(categorized.get('notAvailable')?.length).toEqual(0);
    expect(categorized.get('occupied')?.length).toEqual(0);
  });

  it('should sort available areas by distance', () => {
    const favorites = new Set<string>();
    const parkingAreas: ParkingWithDistance[] = [
      createMockParkingWithDistance('3', ParkingStatus.OPEN, 30, 200),
      createMockParkingWithDistance('5', ParkingStatus.OPEN, 50),
      createMockParkingWithDistance('1', ParkingStatus.OPEN, 10, 100),
      createMockParkingWithDistance('4', ParkingStatus.OPEN, 40),
      createMockParkingWithDistance('2', ParkingStatus.OPEN, 20, 50),
    ];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    const availableWithDistance = [
      ...(categorized.get('close') || []),
      ...(categorized.get('further') || []),
      ...(categorized.get('free') || []),
    ];

    const distanceOrder = availableWithDistance
      .filter((p) => p.distance !== undefined)
      .map((p) => p.area.id);

    expect(distanceOrder).toEqual(['2', '1', '3']);
  });

  it('should handle empty parking areas array', () => {
    const favorites = new Set<string>();
    const parkingAreas: ParkingWithDistance[] = [];

    const categorized = service.categorizeParkingAreas(parkingAreas, favorites);

    expect(categorized.size).toEqual(8);
    expect(categorized.get('favorite')?.length).toEqual(0);
    expect(categorized.get('close')?.length).toEqual(0);
    expect(categorized.get('further')?.length).toEqual(0);
    expect(categorized.get('free')?.length).toEqual(0);
  });
});
