import { InjectionToken, Type } from '@angular/core';
import { WasteBinCardComponent } from '../components/waste-bin-card/waste-bin-card.component';
import { IFeedCardComponent } from '@sw-code/urbo-core';
import { WasteFeedItem } from '../models/WasteFeedItem';

export const WASTE_BIN_CARD_COMPONENT = new InjectionToken<Type<IFeedCardComponent<WasteFeedItem>>>(
  'WASTE_BIN_CARD_COMPONENT',
  {
    factory: () => WasteBinCardComponent,
  },
);
