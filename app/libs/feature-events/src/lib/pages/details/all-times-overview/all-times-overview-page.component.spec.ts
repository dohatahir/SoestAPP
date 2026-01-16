import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AllTimesOverviewPageComponent } from './all-times-overview-page.component';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../services/event.service';
import { createEvent } from '../../../shared/testing/events-test-utils';
import { of } from 'rxjs';
import { getTranslocoModule } from '../../../../transloco-testing.module';
import { CORE_MODULE_CONFIG } from '@sw-code/urbo-core';

describe('AllTimesOverviewPageComponent', () => {
  let component: AllTimesOverviewPageComponent;
  let fixture: ComponentFixture<AllTimesOverviewPageComponent>;

  const mockEvent = createEvent();

  const mockEventService = {
    getById: vi.fn().mockReturnValue(of(mockEvent)),
  };

  const mockActivatedRoute = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue(''),
      },
      queryParams: { title: 'test-title' },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AllTimesOverviewPageComponent, getTranslocoModule()],
      providers: [
        Router,
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: EventService, useValue: mockEventService },
        {
          provide: CORE_MODULE_CONFIG,
          useValue: { appName: 'Test App' },
        },
      ],
    });

    fixture = TestBed.createComponent(AllTimesOverviewPageComponent);
    component = fixture.componentInstance;
    component.occurrenceIndex = 0;
    component.eventId = '12345';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should fetch and set event by ID', () => {
      expect(mockEventService.getById).toHaveBeenCalledWith('12345');
      expect(component.event).toEqual(mockEvent);
    });

    it('should set eventOccurrence correctly', () => {
      expect(component.eventOccurrence).toEqual(mockEvent.occurrences[0]);
    });

    it('should update loading flags', () => {
      expect(component.detailsLoadingComplete).toBe(false);
      expect(component.isContentLoading).toBe(false);
    });
  });
});
