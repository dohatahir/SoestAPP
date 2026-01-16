import { Observable } from 'rxjs';
import { Event } from './models/event.model';
import { EventCategory } from './models/event-categories.model';
import { GroupedSourceCategory, SourceCategory } from '@sw-code/urbo-cms-core';

export abstract class EventAdapter {
  abstract getEvents(
    page: number,
    rows: number,
    searchTerm?: string,
    startDate?: Date,
    endDate?: Date,
    filter?: string,
  ): Observable<{ content: Event[]; totalRecords: number }>;

  abstract getEvent(id: string): Observable<Event>;

  abstract getCategories(): Observable<EventCategory[]>;

  abstract createCategory(category: EventCategory): Observable<EventCategory>;

  abstract getSourceCategories(): Observable<SourceCategory[]>;

  abstract getUnmappedSourceCategories(): Observable<GroupedSourceCategory[]>;

  abstract updateCategory(category: EventCategory): Observable<EventCategory>;

  abstract deleteCategory(category: EventCategory): Observable<void>;
}
