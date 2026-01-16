# Component Customization

This directory contains injection tokens that allow consumers to customize the components used in the feature-news module.

## Available Tokens

- `NEWS_FEED_CARD_COMPONENT`: Used to customize the card component displayed in regular feed views.
- `NEWS_FOR_YOU_CARD_COMPONENT`: Used to customize the card component displayed in "for you" sections.

## How to Use

To provide your own implementation of a component, you can use the Angular dependency injection system to override the default implementation:

```typescript
import { NgModule, Type } from '@angular/core';
import { NEWS_FEED_CARD_COMPONENT, NEWS_FOR_YOU_CARD_COMPONENT } from '@sw-code/urbo-feature-news';
import { CustomNewsCardComponent } from './custom-news-card.component';
import { CustomNewsForYouCardComponent } from './custom-news-for-you-card.component';

@NgModule({
  declarations: [CustomNewsCardComponent, CustomNewsForYouCardComponent],
  providers: [
    {
      provide: NEWS_FEED_CARD_COMPONENT,
      useValue: CustomNewsCardComponent,
    },
    {
      provide: NEWS_FOR_YOU_CARD_COMPONENT,
      useValue: CustomNewsForYouCardComponent,
    },
  ],
})
export class AppModule {}
```

Your custom components must implement the `IFeedCardComponent<NewsFeedItem>` interface:

```typescript
import { Component, Input } from '@angular/core';
import { NewsFeedItem, IFeedCardComponent } from '@sw-code/urbo-feature-news';

@Component({
  selector: 'app-custom-news-card',
  templateUrl: './custom-news-card.component.html',
  styleUrls: ['./custom-news-card.component.scss'],
})
export class CustomNewsCardComponent implements IFeedCardComponent<NewsFeedItem> {
  @Input() feedItem!: NewsFeedItem;
}
```

## Notes

- The default implementations are `NewsFeedCardComponent` and `NewsForYouCardComponent`.
- You can override just one of the components if needed.
- Make sure your custom components handle all the properties and functionality of the default components.
