import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParkingCardComponent } from './parking-card.component';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { ParkingWithDistance } from '../../models/parking.model';
import { createMockParking } from '../../shared/testing/parking-test-utils';
import {
  BrowserService,
  CORE_MODULE_CONFIG,
  DeviceService,
  FeedUpdateService,
  ImageService,
  JsonParsingService,
  MapsNavigationService,
  NavService,
  SettingsPersistenceService,
  StorageService,
} from '@sw-code/urbo-core';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { BottomSectionParkingCardComponent } from '../bottom-section-parking-card/bottom-section-parking-card.component';

@Component({
  selector: 'lib-bottom-section-parking-card',
  template: '<div>Bottom Section</div>',
})
class MockBottomSectionParkingCardComponent {
  @Input() parkingArea!: ParkingWithDistance;
}

describe('ParkingCardComponent', () => {
  let component: ParkingCardComponent;
  let fixture: ComponentFixture<ParkingCardComponent>;

  beforeEach(() => {
    void TestBed.configureTestingModule({
      imports: [getTranslocoModule(), ParkingCardComponent],
      providers: [
        {
          provide: CORE_MODULE_CONFIG,
          useValue: {},
        },
        ImageService,
        MapsNavigationService,
        StorageService,
        FeedUpdateService,
        NavService,
        DeviceService,
        SettingsPersistenceService,
        JsonParsingService,
        BrowserService,
        Router,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => null,
              },
            },
            params: of({}),
            queryParams: of({}),
          },
        },
      ],
    }).compileComponents();

    TestBed.overrideComponent(ParkingCardComponent, {
      remove: { imports: [BottomSectionParkingCardComponent] },
      add: { imports: [MockBottomSectionParkingCardComponent] },
    });

    fixture = TestBed.createComponent(ParkingCardComponent);
    component = fixture.componentInstance;
    component.fromMap = false;
    component.parkingArea = new ParkingWithDistance(
      createMockParking({
        name: 'PH Example Parking',
        displayName: 'PH Example Parking',
        parkingType: 'GARAGE',
      }),
    );

    fixture.detectChanges();

    void fixture.whenStable().then(() => {
      fixture.detectChanges();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the correct name without prefix', () => {
    const title = fixture.nativeElement.querySelector('ion-card-title');
    expect(title.textContent).toContain('PH Example Parking');
  });

  describe('useAdjustedHeaderTopClasses', () => {
    it('should return true when parkingArea.distance is not empty', () => {
      component.parkingArea.distance = 5;
      fixture.detectChanges();
      expect(component.useAdjustedHeaderTopClasses).toBe(true);
    });

    it('should return false when parkingArea.distance is empty', () => {
      component.parkingArea.distance = undefined;
      fixture.detectChanges();
      expect(component.useAdjustedHeaderTopClasses).toBe(false);
    });
  });
});
