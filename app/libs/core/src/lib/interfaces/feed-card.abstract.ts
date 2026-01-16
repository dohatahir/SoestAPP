import { Component, inject, Input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { FeedItem } from '../models/feed-item.model';
import { ImageService } from '../services/image/image.service';

@Component({
  template: '',
})
export abstract class AbstractFeedCardComponent<T extends FeedItem> {
  @Input() feedItem!: T;
  @Input() routerLink: null | any[] = null; // eslint-disable-line
  @Input() state: { [p: string]: unknown } | undefined;
  protected translateService = inject(TranslocoService);
  private readonly imageService = inject(ImageService);

  get imageUrl(): string | null {
    return this.imageService.getThumbnailImageUrl(this.feedItem?.image);
  }
}
