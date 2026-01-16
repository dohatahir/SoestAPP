import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventFeedYourInterestSectionComponent } from './event-feed-your-interest-section.component';
import { EventService } from '../../services/event.service';
import { of } from 'rxjs';
import { createEventFeedItem } from '../../shared/testing/events-test-utils';
import { vi } from 'vitest';
import { getTranslocoModule } from '../../../transloco-testing.module';

const getFeedablesUpcoming = vi.fn().mockReturnValue(
  of({
    content: [
      createEventFeedItem({ id: '1', title: 'Item 1' }),
      createEventFeedItem({ id: '2', title: 'Item 2' }),
    ],
    totalRecords: 2,
  }),
);

const getBookmarkedEventIds = vi.fn().mockReturnValue(of(['1', '2']));

const MockEventService = class {
  getFeedablesUpcoming = getFeedablesUpcoming;
  getBookmarkedEventIds = getBookmarkedEventIds;
};

describe('EventFeedYourInterestSection', () => {
  let component: EventFeedYourInterestSectionComponent;
  let fixture: ComponentFixture<EventFeedYourInterestSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventFeedYourInterestSectionComponent, getTranslocoModule()],
      providers: [{ provide: EventService, useFactory: () => new MockEventService() }],
    }).compileComponents();

    fixture = TestBed.createComponent(EventFeedYourInterestSectionComponent);
    component = fixture.componentInstance;
    component.feedItemsInterests = [];
    component.contentLoadingComplete = true;
    component.moreContentAvailable = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle no items initially and load items correctly', async () => {
    expect(component.feedItemsInterests.length).toBe(0);
    expect(getFeedablesUpcoming).not.toHaveBeenCalled();

    await component.loadMoreFeedItems({ target: { complete: vi.fn() } });

    expect(getFeedablesUpcoming).toHaveBeenCalled();
    expect(component.contentLoadingComplete).toBe(true);
  });

  describe('loadMoreFeedItems', () => {
    it('should update feed items on call', async () => {
      component.feedItemsInterests.pop();
      component.currentPageIndex = 0;

      await component.loadMoreFeedItems({ target: { complete: vi.fn() } });

      expect(component.feedItemsInterests.length).toBe(2);
      expect(component.feedItemsInterests[0].id).toBe('1');
    });

    it('should call complete on event at the end of loadMoreFeedItems', async () => {
      const complete = vi.fn();

      getFeedablesUpcoming.mockReturnValueOnce(
        of({
          content: [
            createEventFeedItem({ id: '1' }),
            createEventFeedItem({ id: '2' }),
            createEventFeedItem({ id: '3' }),
          ],
          totalRecords: 3,
        }),
      );

      component.currentPageIndex = 0;
      await component.loadMoreFeedItems({ target: { complete } });
      expect(complete).toHaveBeenCalled();
    });

    it('should increment paginationPage on call', async () => {
      getFeedablesUpcoming.mockReturnValueOnce(
        of({
          content: [
            createEventFeedItem({ id: '1' }),
            createEventFeedItem({ id: '2' }),
            createEventFeedItem({ id: '3' }),
          ],
          totalRecords: 3,
        }),
      );

      component.currentPageIndex = 0;
      await component.loadMoreFeedItems({ target: { complete: vi.fn() } });
      expect(component.currentPageIndex).toBe(1);
    });
  });
});
