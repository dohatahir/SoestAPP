# Component Customization

This directory contains injection tokens that allow consumers to customize the components used in the feature-parking module.

## Available Tokens

- `PARKING_CARD_COMPONENT`: Used to customize the card component displayed in regular feed views.
- `PARKING_FOR_YOU_CARD_COMPONENT`: Used to customize the card component displayed in "for you" sections.

## How to Use

To provide your own implementation of a component, you can use the Angular dependency injection system to override the default implementation:

```typescript
import { NgModule, Type } from '@angular/core';
import {
  PARKING_CARD_COMPONENT,
  PARKING_FOR_YOU_CARD_COMPONENT,
} from '@sw-code/urbo-feature-parking';
import { CustomParkingCardComponent } from './custom-parking-card.component';
import { CustomParkingForYouCardComponent } from './custom-parking-for-you-card.component';

@NgModule({
  declarations: [CustomParkingCardComponent, CustomParkingForYouCardComponent],
  providers: [
    {
      provide: PARKING_CARD_COMPONENT,
      useValue: CustomParkingCardComponent,
    },
    {
      provide: PARKING_FOR_YOU_CARD_COMPONENT,
      useValue: CustomParkingForYouCardComponent,
    },
  ],
})
export class AppModule {}
```

Your custom components must implement the `IFeedCardComponent<ParkingFeedItem>` interface:

```typescript
import { Component, Input } from '@angular/core';
import { ParkingFeedItem, IFeedCardComponent } from '@sw-code/urbo-feature-parking';

@Component({
  selector: 'app-custom-parking-card',
  templateUrl: './custom-parking-card.component.html',
  styleUrls: ['./custom-parking-card.component.scss'],
})
export class CustomParkingCardComponent implements IFeedCardComponent<ParkingFeedItem> {
  @Input() feedItem!: ParkingFeedItem;
}
```

## Notes

- The default implementations are `ParkingCardComponent` and `ParkingCardForYouComponent`.
- You can override just one of the components if needed.
- Make sure your custom components handle all the properties and functionality of the default components.
