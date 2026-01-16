import { SourceCategoryResponse } from '@sw-code/urbo-cms-backend-api';
import { GroupedSourceCategory } from '../models/grouped-source-category.model';
import { SourceCategory } from '../models/source-category.model';

export class SourceCategoryMapper {
  private static readonly FALLBACK = 'Keine Originalquelle';

  static mapToSourceCategories(dto: SourceCategoryResponse[]): SourceCategory[] {
    return dto.map((item) => ({
      id: item.id,
      name: item.name,
      apiSource: item.apiSource && item.apiSource.length > 0 ? item.apiSource : this.FALLBACK,
    }));
  }

  static mapToGroupedSourceCategories(dto: SourceCategoryResponse[]): GroupedSourceCategory[] {
    const groupMap = new Map<string, Set<string>>();
    const fallback = this.FALLBACK;

    for (const item of dto) {
      const api = item.apiSource && item.apiSource.length > 0 ? item.apiSource : fallback;
      const name = item.name;
      if (!name) continue;

      if (!groupMap.has(api)) {
        groupMap.set(api, new Set<string>());
      }

      groupMap.get(api)?.add(name);
    }

    const result: GroupedSourceCategory[] = [];

    for (const [apiSource, namesSet] of groupMap.entries()) {
      const names = Array.from(namesSet).sort((a, b) =>
        a.localeCompare(b, 'de', { sensitivity: 'base' }),
      );
      result.push({ apiSource, names });
    }

    result.sort((a, b) => a.apiSource.localeCompare(b.apiSource, 'de', { sensitivity: 'base' }));

    return result;
  }

  static toGroupedUiOptions<TItem, TGroup extends { label: string; items: TItem[] }>(
    dto: SourceCategoryResponse[],
    makeItem: (name: string, id: string, apiSource: string) => TItem,
    makeGroup: (label: string, items: TItem[]) => TGroup,
  ): TGroup[] {
    const fallback = this.FALLBACK;

    const normalized = dto
      .map((c) => ({
        id: c.id,
        name: c.name,
        apiSource: c.apiSource && c.apiSource.length > 0 ? c.apiSource : fallback,
      }))
      .sort((a, b) => {
        const byApi = a.apiSource.localeCompare(b.apiSource, 'de', { sensitivity: 'base' });
        if (byApi === 0) {
          return a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
        }
        return byApi;
      });

    const grouped = new Map<string, Array<{ item: TItem; sortKey: string }>>();

    for (const category of normalized) {
      const item = makeItem(category.name, category.id, category.apiSource);
      const bucket = grouped.get(category.apiSource) ?? [];
      bucket.push({ item, sortKey: category.name });
      grouped.set(category.apiSource, bucket);
    }

    const groups = Array.from(grouped.entries()).map(([apiSource, entries]) => {
      entries.sort((a, b) => a.sortKey.localeCompare(b.sortKey, 'de', { sensitivity: 'base' }));
      const items = entries.map((e) => e.item);
      return makeGroup(apiSource, items);
    });

    groups.sort((a, b) => a.label.localeCompare(b.label, 'de', { sensitivity: 'base' }));

    return groups;
  }
}
