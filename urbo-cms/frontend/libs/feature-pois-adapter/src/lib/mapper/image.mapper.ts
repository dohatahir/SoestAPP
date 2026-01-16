import { ImageDto } from '@sw-code/urbo-cms-backend-api';
import { Image } from '@sw-code/urbo-cms-core';

export class ImageMapper {
  static mapToModel(image: ImageDto): Image | null {
    if (!image) return null;

    return {
      originalSource: image.imageSource,
      copyright: image.copyrightHolder ?? undefined,
      description: image.description ?? undefined,
      thumbnail: {
        filename: image.thumbnail?.filename,
        width: image.thumbnail?.width,
        height: image.thumbnail?.height,
      },
      highRes: {
        filename: image.highRes?.filename,
        width: image.highRes?.width,
        height: image.highRes?.height,
      },
    };
  }
}
