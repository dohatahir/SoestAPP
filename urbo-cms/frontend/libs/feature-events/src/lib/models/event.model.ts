import { Image } from '@sw-code/urbo-cms-core';

export type EventStatus =
  | 'SCHEDULED'
  | 'FINISHED'
  | 'MOVED_ONLINE'
  | 'RESCHEDULED'
  | 'CANCELLED'
  | 'POSTPONED';

export interface EventOffer {
  url?: string;
  price?: string;
  availability?: string;
  description?: string;
}

export interface Event {
  id: string;
  title: string;
  status: EventStatus | null;
  apiSource: string;
  address: Address;
  contactPoint: ContactPoint;
  dateModified: Date | null;
  categories: string[];
  subTitle: string | null;
  occurrences: EventOccurrence[];
  description: string | null;
  image: Image | null;
  offer: EventOffer | null;
}

export class EventOccurrence {
  id: string;
  status: string;
  source: string;
  dateCreated: Date;
  start: Date;
  end: Date;

  constructor(
    id: string,
    status: string,
    source: string,
    dateCreated: Date,
    start: Date,
    end: Date,
  ) {
    this.id = id;
    this.status = status;
    this.source = source;
    this.dateCreated = dateCreated;
    this.start = start;
    this.end = end;
  }
}

export interface DateRange {
  startDate?: string;
  endDate?: string;
}

export interface Address {
  locationName: string;
  street?: string;
  postalCode?: string;
  city?: string;
  coordinates?: Coordinates | null;
}

export interface Coordinates {
  lat: number | null;
  long: number | null;
}

export interface ContactPoint {
  name: string | null;
  telephone: string | null;
  email: string | null;
}
