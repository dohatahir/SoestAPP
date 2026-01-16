import { TestBed } from '@angular/core/testing';
import { EventFeedFilterService } from './event-feed-filter.service';
import { FeedFilterType } from '@sw-code/urbo-core';
import { endOfDay, startOfToday, addDays } from 'date-fns';

describe('EventFeedFilterService (local time)', () => {
  let service: EventFeedFilterService;

  beforeEach(() => {
    vi.useFakeTimers().setSystemTime(new Date(2024, 0, 1));
    TestBed.configureTestingModule({
      providers: [EventFeedFilterService],
    });
    service = TestBed.inject(EventFeedFilterService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('calculateDates', () => {
    it('should return undefined dates for FeedFilterType.all', () => {
      const result = service.calculateDates(FeedFilterType.all, new Date(), new Date());
      expect(result).toEqual({ startDate: undefined, endDate: undefined });
    });

    it("should return today's local date range for FeedFilterType.today", () => {
      const expectedStart = startOfToday();
      const expectedEnd = endOfDay(expectedStart);

      const result = service.calculateDates(FeedFilterType.today, new Date(), new Date());

      expect(result.startDate?.getTime()).toBe(expectedStart.getTime());
      expect(result.endDate?.getTime()).toBe(expectedEnd.getTime());
    });

    it("should return tomorrow's local range for FeedFilterType.tomorrow", () => {
      const expectedStart = addDays(startOfToday(), 1);
      const expectedEnd = endOfDay(expectedStart);

      const result = service.calculateDates(FeedFilterType.tomorrow, new Date(), new Date());

      expect(result.startDate?.getTime()).toBe(expectedStart.getTime());
      expect(result.endDate?.getTime()).toBe(expectedEnd.getTime());
    });

    it('should return upcoming weekend for FeedFilterType.thisWeekend when today is Monday (Jan 1, 2024)', () => {
      const expectedStart = new Date(2024, 0, 5);
      const expectedEnd = endOfDay(new Date(2024, 0, 7));

      const result = service.calculateDates(FeedFilterType.thisWeekend, new Date(), new Date());

      expect(result.startDate?.getTime()).toBe(expectedStart.getTime());
      expect(result.endDate?.getTime()).toBe(expectedEnd.getTime());
    });

    it('should return current weekend for FeedFilterType.thisWeekend when today is Friday', () => {
      vi.setSystemTime(new Date(2024, 0, 5)); // Jan 5, 2024 = Friday
      const expectedStart = new Date(2024, 0, 5);
      const expectedEnd = endOfDay(new Date(2024, 0, 7));

      const result = service.calculateDates(FeedFilterType.thisWeekend, new Date(), new Date());

      expect(result.startDate?.getTime()).toBe(expectedStart.getTime());
      expect(result.endDate?.getTime()).toBe(expectedEnd.getTime());
    });

    it('should return current day range for FeedFilterType.thisWeekend when today is Sunday', () => {
      vi.setSystemTime(new Date(2024, 0, 7)); // Jan 7, 2024 = Sunday
      const expectedStart = new Date(2024, 0, 7);
      const expectedEnd = endOfDay(expectedStart);

      const result = service.calculateDates(FeedFilterType.thisWeekend, new Date(), new Date());

      expect(result.startDate?.getTime()).toBe(expectedStart.getTime());
      expect(result.endDate?.getTime()).toBe(expectedEnd.getTime());
    });

    it('should return provided custom range for FeedFilterType.selectDays', () => {
      const customStart = new Date(2024, 1, 10);
      const customEnd = new Date(2024, 1, 15);

      const result = service.calculateDates(FeedFilterType.selectDays, customStart, customEnd);

      expect(result.startDate?.getTime()).toBe(customStart.getTime());
      expect(result.endDate?.getTime()).toBe(customEnd.getTime());
    });
  });

  describe('initializeSelectDays', () => {
    it('should return today + 7 and today + 14 days', () => {
      const expectedStart = addDays(startOfToday(), 7);
      const expectedEnd = addDays(startOfToday(), 14);

      const { customFromDate, customToDate } = service.initializeSelectDays();

      expect(customFromDate.getTime()).toBe(expectedStart.getTime());
      expect(customToDate.getTime()).toBe(expectedEnd.getTime());
    });
  });
});
