import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventFeedFilterComponent } from './event-feed-filter.component';
import { EventFeedFilterService } from '../../services/feed-filter/event-feed-filter.service';
import { FeedFilterType } from '@sw-code/urbo-core';
import { endOfDay, formatISO } from 'date-fns';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('EventFeedFilterComponent', () => {
  let component: EventFeedFilterComponent;
  let fixture: ComponentFixture<EventFeedFilterComponent>;

  const mockFromDate = new Date(Date.UTC(2021, 0, 1));
  const mockToDate = new Date(Date.UTC(2021, 0, 2));

  const initializeSelectDaysMock = vi.fn().mockReturnValue({
    customFromDate: mockFromDate,
    customToDate: mockToDate,
  });

  const calculateDatesMock = vi.fn();

  beforeEach(() => {
    void TestBed.configureTestingModule({
      imports: [EventFeedFilterComponent, getTranslocoModule()],
      providers: [
        {
          provide: EventFeedFilterService,
          useValue: {
            initializeSelectDays: initializeSelectDaysMock,
            calculateDates: calculateDatesMock,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EventFeedFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with correct default dates', () => {
    expect(component.selectedFilter).toBe(FeedFilterType.all);
    expect(initializeSelectDaysMock).toHaveBeenCalled();
    expect(component.customFromDate).toBe(formatISO(mockFromDate));
    expect(component.customToDate).toBe(formatISO(mockToDate));
  });

  it('should emit correct filter when segment changes', () => {
    const event = {
      detail: {
        value: FeedFilterType.today,
      },
    };

    const expectedPeriod = {
      startDate: new Date(Date.UTC(2024, 0, 1)),
      endDate: new Date(Date.UTC(2024, 0, 1, 23, 59, 59, 999)),
    };

    calculateDatesMock.mockReturnValue(expectedPeriod);
    const emitSpy = vi.spyOn(component.filterChanged, 'emit');

    component.segmentChanged(event);

    expect(calculateDatesMock).toHaveBeenCalledWith(
      FeedFilterType.today,
      new Date(component.customFromDate),
      new Date(component.customToDate),
    );

    expect(emitSpy).toHaveBeenCalledWith({
      filter: FeedFilterType.today,
      period: expectedPeriod,
    });
  });

  it('should adjust end date if before start date and emit updated filter', () => {
    const emitSpy = vi.spyOn(component.filterChanged, 'emit');

    component.customFromDate = formatISO(new Date(2023, 11, 25));
    component.customToDate = formatISO(new Date(2023, 11, 24));

    component.onCustomDateChanged();

    const expectedAdjustedTo = endOfDay(new Date(2023, 11, 25)).toISOString();

    expect(component.customToDate).toBe(expectedAdjustedTo);
    expect(emitSpy).toHaveBeenCalledWith({
      filter: FeedFilterType.selectDays,
      period: {
        startDate: new Date(component.customFromDate),
        endDate: new Date(expectedAdjustedTo),
      },
    });
  });
});
