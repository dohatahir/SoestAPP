import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BottomSectionParkingCardComponent } from './bottom-section-parking-card.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { By } from '@angular/platform-browser';
import { IonRow } from '@ionic/angular/standalone';
import { GeneralIconComponent, IconColor } from '@sw-code/urbo-ui';
import { Parking, ParkingStatus, ParkingWithDistance } from '../../models/parking.model';
import { ParkingStatusComponent } from '../status/parking-status.component';
import { TranslocoDirective } from '@jsverse/transloco';
import { BadgeStatus } from '../../models/badge-status.enum';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('BottomSectionParkingCardComponent', () => {
  let component: BottomSectionParkingCardComponent;
  let fixture: ComponentFixture<BottomSectionParkingCardComponent>;

  const createMockParking = (options: Partial<Parking> = {}): Parking => {
    return new Parking({
      id: 'parkingId1',
      name: 'Test Parking',
      displayName: 'Test Parking Display',
      parkingType: 'GARAGE',
      status: ParkingStatus.OPEN,
      coordinates: { lat: 51.123, long: 7.456 },
      openingHours: {
        MONDAY: { from: '08:00:00', to: '20:00:00' },
        TUESDAY: { from: '08:00:00', to: '20:00:00' },
        WEDNESDAY: { from: '08:00:00', to: '20:00:00' },
        THURSDAY: { from: '08:00:00', to: '20:00:00' },
        FRIDAY: { from: '08:00:00', to: '20:00:00' },
        SATURDAY: { from: '10:00:00', to: '18:00:00' },
        SUNDAY: { from: '10:00:00', to: '18:00:00' },
      },
      parkingCapacityRemaining: 15,
      address: {
        street: 'Test Street 1',
        postalCode: '12345',
        city: 'Test City',
      },
      priceDescription: [
        { value: 'First hour: $2, Additional hour: $1', language: 'EN' },
        { value: 'Erste Stunde: 2€, Weitere Stunde: 1€', language: 'DE' },
      ],
      description: [
        { value: 'Test parking description in English', language: 'EN' },
        { value: 'Test Parkplatz Beschreibung auf Deutsch', language: 'DE' },
      ],
      smart: false,
      specialCapacity: null,
      ...options,
    });
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BottomSectionParkingCardComponent,
        IonRow,
        GeneralIconComponent,
        ParkingStatusComponent,
        TranslocoDirective,
        getTranslocoModule(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(BottomSectionParkingCardComponent);
    component = fixture.componentInstance;

    component.parkingArea = new ParkingWithDistance(createMockParking());

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display parking type information', () => {
    const parkingInfo = fixture.debugElement.query(By.css('.parking-info'));
    expect(parkingInfo).toBeTruthy();

    const displayName = parkingInfo.query(By.css('p.hint-regular'));
    expect(displayName).toBeTruthy();
  });

  it('should display parking status component', () => {
    const statusComponent = fixture.debugElement.query(By.directive(ParkingStatusComponent));
    expect(statusComponent).toBeTruthy();
  });

  it('should not display special capacity section when no special capacities', () => {
    const specialCapacityRow = fixture.debugElement.query(By.css('.bottom-row-accessibility'));
    expect(specialCapacityRow).toBeFalsy();
  });

  it('should display special capacity section when special capacities are available', () => {
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        specialCapacity: {
          eCharging: 3,
          accessible: 2,
          family: 0,
        },
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();

    const specialCapacityRow = fixture.debugElement.query(
      By.css('.bottom-row-accessibility-adjusted'),
    );
    expect(specialCapacityRow).toBeTruthy();

    const parkingInfoElements = specialCapacityRow.queryAll(By.css('.parking-info'));
    expect(parkingInfoElements.length).toBe(2);
  });

  it('should handle display of all three special capacities differently', () => {
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        specialCapacity: {
          eCharging: 3,
          accessible: 2,
          family: 1,
        },
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();

    const specialCapacityRow = fixture.debugElement.query(
      By.css('.bottom-row-accessibility-adjusted'),
    );
    expect(specialCapacityRow).toBeTruthy();
    expect(specialCapacityRow.classes['three-caps']).toBeTruthy();

    const iconsRow = specialCapacityRow.query(By.css('.parking-icons-row'));
    expect(iconsRow).toBeTruthy();

    const icons = iconsRow.queryAll(By.directive(GeneralIconComponent));
    expect(icons.length).toBe(3);
  });

  it('should update status when parkingArea changes', () => {
    const updateStatusSpy = vi.spyOn(component as any, 'updateStatusAndSpots');

    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        status: ParkingStatus.CLOSED,
        parkingCapacityRemaining: 0,
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });

    expect(updateStatusSpy).toHaveBeenCalled();
    expect(component.status).not.toBe(BadgeStatus.Unknown);
  });

  it('should handle null parkingCapacityRemaining', () => {
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        parkingCapacityRemaining: null,
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should handle different parking types', () => {
    expect(component.parkingArea.parkingIcon).toBe('house_siding');
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        parkingType: 'PARKING_SPOT',
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();

    expect(component.parkingArea.parkingIcon).toBe('local_parking');
  });

  it('should set appropriate colors for special capacity icons', () => {
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        specialCapacity: {
          eCharging: 3,
          accessible: 2,
          family: 1,
        },
      }),
    );

    component.ngOnChanges({
      parkingArea: {
        currentValue: component.parkingArea,
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();

    const colorMap = {
      accessible: IconColor.accentBlue,
      eCharging: IconColor.accentIllustrationGlow,
      family: IconColor.secondaryForeground,
    };

    component.specialCapacityItems.forEach((item) => {
      expect(item.color).toBe(colorMap[item.key]);
    });
  });
});
