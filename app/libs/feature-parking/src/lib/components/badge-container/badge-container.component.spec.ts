import { BadgeContainerComponent } from './badge-container.component';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createMockParking } from '../../shared/testing/parking-test-utils';
import { ParkingStatus } from '../../models/parking.model';
import { BadgeStatus } from '../../models/badge-status.enum';

describe('BadgeContainerComponent', () => {
  let component: BadgeContainerComponent;
  let fixture: ComponentFixture<BadgeContainerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BadgeContainerComponent, getTranslocoModule()],
    });

    fixture = TestBed.createComponent(BadgeContainerComponent);

    component = fixture.componentInstance;
    component.parking = createMockParking();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call updateStatusAndSpots to set the status', () => {
      const updateStatusSpy = vi
        .spyOn(component as any, 'updateStatusAndSpots')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});

      component.ngOnInit();

      expect(updateStatusSpy).toHaveBeenCalled();
    });

    it('should set status to Unknown when capacity is negative', () => {
      component.parking.parkingCapacityRemaining = -10;
      component.parking.status = ParkingStatus.OPEN;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.Disturbance);
    });

    it('should set status to Closed when parking status is CLOSED', () => {
      component.parking.status = ParkingStatus.CLOSED;
      component.parking.parkingCapacityRemaining = 20;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.Closed);
    });

    it('should set status to Unknown when parking status is UNKNOWN', () => {
      component.parking.status = ParkingStatus.UNKNOWN;
      component.parking.parkingCapacityRemaining = 20;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.Unknown);
    });

    it('should set status to LowCapacity when capacity is less than 5', () => {
      component.parking.parkingCapacityRemaining = 3;
      component.parking.status = ParkingStatus.OPEN;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.LowCapacity);
    });

    it('should set status to HighCapacityAvailable when capacity is 5 or more', () => {
      component.parking.parkingCapacityRemaining = 5;
      component.parking.status = ParkingStatus.OPEN;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.HighCapacityAvailable);
    });

    it('should set status to HighCapacityAvailable when capacity is high', () => {
      component.parking.parkingCapacityRemaining = 100;
      component.parking.status = ParkingStatus.OPEN;

      component.ngOnInit();

      expect(component.status).toBe(BadgeStatus.HighCapacityAvailable);
    });
  });

  describe('badgeClasses', () => {
    it('should return correct classes including "badge-negative" for closed status', () => {
      component.status = BadgeStatus.Closed;
      expect(component.backgroundClasses).toEqual({
        'badge-high': false,
        'badge-negative': true,
        'badge-unknown': false,
      });
    });

    it('should return correct classes including "badge-high" for high capacity', () => {
      component.status = BadgeStatus.HighCapacityAvailable;

      expect(component.backgroundClasses).toEqual({
        'badge-high': true,
        'badge-negative': false,
        'badge-unknown': false,
      });
    });

    it('should return correct classes including "badge-negative" for low capacity with smart parking', () => {
      component.status = BadgeStatus.LowCapacity;
      component.parking.smart = true;

      expect(component.backgroundClasses).toEqual({
        'badge-high': false,
        'badge-negative': true,
        'badge-unknown': false,
      });
    });

    it('should return correct classes including "badge-unknown" for unknown status', () => {
      component.status = BadgeStatus.Unknown;
      component.parking.smart = true;

      expect(component.backgroundClasses).toEqual({
        'badge-high': false,
        'badge-negative': false,
        'badge-unknown': true,
      });
    });

    it('should return correct classes including "badge-unknown" when parking is not smart, regardless of status', () => {
      component.status = BadgeStatus.HighCapacityAvailable;
      component.parking.smart = false;

      expect(component.backgroundClasses).toEqual({
        'badge-high': true,
        'badge-negative': false,
        'badge-unknown': true,
      });
    });

    it('should return correct classes for low capacity but non-smart parking', () => {
      component.status = BadgeStatus.LowCapacity;
      component.parking.smart = false;

      expect(component.backgroundClasses).toEqual({
        'badge-high': false,
        'badge-negative': false,
        'badge-unknown': true,
      });
    });

    it('should return correct classes for closed status but non-smart parking', () => {
      component.status = BadgeStatus.Closed;
      component.parking.smart = false;

      expect(component.backgroundClasses).toEqual({
        'badge-high': false,
        'badge-negative': false,
        'badge-unknown': true,
      });
    });
  });
});
