import { JsonUtils } from './json-utils';
import { Media } from '../components/media-list-picker/media-list-picker.component';
import { FileUtils } from './file-utils';

export class MediaUtils {
  static displayName(media: Media): string {
    return (media.name || media.originalFilename || media.filename || '').trim();
  }

  static renameByUrl(items: Media[], url: string, name: string): Media[] {
    return items.map((item) => (item.url === url ? { ...item, name } : item));
  }

  static mergeUniqueByUrl(existingItems: Media[], itemsToAdd: Media[]): Media[] {
    const existingUrls = new Set(existingItems.map((item) => item.url));
    const mergedItems = [...existingItems];

    for (const media of itemsToAdd) {
      if (!media.url || existingUrls.has(media.url)) continue;
      mergedItems.push({ ...media });
      existingUrls.add(media.url);
    }

    return mergedItems;
  }

  static parseFromUnknown(value: unknown): Media[] {
    if (!Array.isArray(value)) return [];

    const result: Media[] = [];
    for (const element of value) {
      const media = this.tryCoerceMedia(element);
      if (media) result.push(media);
    }

    return result;
  }

  private static tryCoerceMedia(value: unknown): Media | null {
    if (!JsonUtils.isRecord(value)) return null;

    const url = JsonUtils.getString(value, 'url');
    const filename = JsonUtils.getString(value, 'filename');
    if (!url || !filename) return null;

    const name = JsonUtils.getString(value, 'name') ?? undefined;
    const originalFilename = JsonUtils.getString(value, 'originalFilename') ?? undefined;

    const explicitType = JsonUtils.getString(value, 'type');
    const type = explicitType ?? FileUtils.guessMimeFromFilename(filename);

    return {
      url,
      filename,
      type,
      ...(name ? { name } : {}),
      ...(originalFilename ? { originalFilename } : {}),
    };
  }
}
