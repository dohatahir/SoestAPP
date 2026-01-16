# Component Customization

This directory contains injection tokens that allow consumers to customize the components used in the feature-waste module.

## Available Tokens

- `WASTE_BIN_CARD_COMPONENT`: Used to customize the card component displayed in regular feed views.
- `WASTE_BIN_FOR_YOU_CARD_COMPONENT`: Used to customize the card component displayed in "for you" sections.

## How to Use

To provide your own implementation of a component, you can use the Angular dependency injection system to override the default implementation:

```typescript
import { NgModule, Type } from '@angular/core';
import {
  WASTE_BIN_CARD_COMPONENT,
  WASTE_BIN_FOR_YOU_CARD_COMPONENT,
} from '@sw-code/urbo-feature-waste';
import { CustomWasteBinCardComponent } from './custom-waste-bin-card.component';
import { CustomWasteBinForYouCardComponent } from './custom-waste-bin-for-you-card.component';

@NgModule({
  declarations: [CustomWasteBinCardComponent, CustomWasteBinForYouCardComponent],
  providers: [
    {
      provide: WASTE_BIN_CARD_COMPONENT,
      useValue: CustomWasteBinCardComponent,
    },
    {
      provide: WASTE_BIN_FOR_YOU_CARD_COMPONENT,
      useValue: CustomWasteBinForYouCardComponent,
    },
  ],
})
export class AppModule {}
```

Your custom components must implement the `IFeedCardComponent<WasteFeedItem>` interface:

```typescript
import { Component, Input } from '@angular/core';
import { WasteFeedItem, IFeedCardComponent } from '@sw-code/urbo-feature-waste';

@Component({
  selector: 'app-custom-waste-bin-card',
  templateUrl: './custom-waste-bin-card.component.html',
  styleUrls: ['./custom-waste-bin-card.component.scss'],
})
export class CustomWasteBinCardComponent implements IFeedCardComponent<WasteFeedItem> {
  @Input() feedItem!: WasteFeedItem;
}
```

## Notes

- The default implementations are `WasteBinCardComponent` and `WasteBinCardForYouComponent`.
- You can override just one of the components if needed.
- Make sure your custom components handle all the properties and functionality of the default components.
