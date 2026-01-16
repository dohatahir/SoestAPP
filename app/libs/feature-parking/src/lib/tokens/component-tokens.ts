import { InjectionToken, Type } from '@angular/core';
import { ParkingCardForYouComponent } from '../components/parking-card-for-you/parking-card-for-you.component';
import { IFeedCardComponent } from '@sw-code/urbo-core';
import { ParkingFeedItem } from '../models/parking-feed-item';

export const PARKING_CARD_COMPONENT = new InjectionToken<Type<IFeedCardComponent<ParkingFeedItem>>>(
  'PARKING_CARD_COMPONENT',
  {
    factory: () => ParkingCardForYouComponent,
  },
);

export const PARKING_FOR_YOU_CARD_COMPONENT = new InjectionToken<
  Type<IFeedCardComponent<ParkingFeedItem>>
>('PARKING_FOR_YOU_CARD_COMPONENT', {
  factory: () => ParkingCardForYouComponent,
});
