# Component Customization

This directory contains injection tokens that allow consumers to customize the components used in the feature-events module.

## Available Tokens

- `EVENT_FEED_CARD_COMPONENT`: Used to customize the card component displayed in regular feed views.
- `EVENT_FOR_YOU_CARD_COMPONENT`: Used to customize the card component displayed in "for you" sections.

## How to Use

To provide your own implementation of a component, you can use the Angular dependency injection system to override the default implementation:

```typescript
import { NgModule, Type } from '@angular/core';
import {
  EVENT_FEED_CARD_COMPONENT,
  EVENT_FOR_YOU_CARD_COMPONENT,
} from '@sw-code/urbo-feature-events';
import { CustomEventCardComponent } from './custom-event-card.component';
import { CustomEventForYouCardComponent } from './custom-event-for-you-card.component';

@NgModule({
  declarations: [CustomEventCardComponent, CustomEventForYouCardComponent],
  providers: [
    {
      provide: EVENT_FEED_CARD_COMPONENT,
      useValue: CustomEventCardComponent,
    },
    {
      provide: EVENT_FOR_YOU_CARD_COMPONENT,
      useValue: CustomEventForYouCardComponent,
    },
  ],
})
export class AppModule {}
```

Your custom components must implement the `IFeedCardComponent<EventFeedItem>` interface:

```typescript
import { Component, Input } from '@angular/core';
import { EventFeedItem, IFeedCardComponent } from '@sw-code/urbo-feature-events';

@Component({
  selector: 'app-custom-event-card',
  templateUrl: './custom-event-card.component.html',
  styleUrls: ['./custom-event-card.component.scss'],
})
export class CustomEventCardComponent implements IFeedCardComponent<EventFeedItem> {
  @Input() feedItem!: EventFeedItem;
}
```

## Notes

- The default implementations are `EventFeedCardComponent` and `EventForYouCardComponent`.
- You can override just one of the components if needed.
- Make sure your custom components handle all the properties and functionality of the default components.
