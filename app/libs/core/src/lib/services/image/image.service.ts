import { inject, Injectable } from '@angular/core';
import { CORE_MODULE_CONFIG } from '../../core-module.config';
import { Image, ImageFile, ImageResource } from '../../models/feed-item.model';

@Injectable()
export class ImageService {
  private readonly config = inject(CORE_MODULE_CONFIG);

  filenameToResourceUrl(filename: string): string {
    return this.config.apiBaseUrl + '/files/' + filename;
  }

  getThumbnailImageUrl(image: Image | null | undefined): string | null {
    return this.filenameOrNullToResourceUrlOrNull(image?.thumbnail?.filename);
  }

  getHighResImageUrl(image: Image | null | undefined): string | null {
    return this.filenameOrNullToResourceUrlOrNull(image?.highRes?.filename);
  }

  filenameOrNullToResourceUrlOrNull(filename: string | null | undefined): string | null {
    return filename ? this.filenameToResourceUrl(filename) : null;
  }

  imageToResource(image: ImageFile | null | undefined): ImageResource | null {
    const url = this.filenameOrNullToResourceUrlOrNull(image?.filename);
    if (!url) return null;

    return {
      src: url,
      width: image?.width ?? undefined,
      height: image?.height ?? undefined,
    };
  }

  thumbnailResource(image: Image | null | undefined): ImageResource | null {
    return this.imageToResource(image?.thumbnail);
  }

  highResResource(image: Image | null | undefined): ImageResource | null {
    return this.imageToResource(image?.highRes);
  }
}
