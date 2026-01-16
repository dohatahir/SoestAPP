import { EventEmitter, Injectable } from '@angular/core';
import { Category, GroupCategory } from '../../models/category.model';
import { Poi, PoiCategory } from '../../models/poi.model';
import * as maplibregl from 'maplibre-gl';

@Injectable({ providedIn: 'root' })
export class MapService {
  onMapReady = new EventEmitter<void>();
  private map!: maplibregl.Map;
  private geolocateControl!: maplibregl.GeolocateControl;
  private navigationControl!: maplibregl.NavigationControl;

  setMap(map: maplibregl.Map): void {
    this.map = map;
    this.onMapReady.emit();
  }

  getMap(): maplibregl.Map {
    return this.map;
  }

  getCurrentCenter(): { lat: number; long: number } | null {
    const map = this.getMap();

    if (map) {
      const center = map.getCenter();
      return { lat: center.lat, long: center.lng };
    }

    return null;
  }

  updateControlPositions(position: 'top-right' | 'bottom-right'): void {
    try {
      if (this.geolocateControl && this.map.hasControl(this.geolocateControl)) {
        this.map.removeControl(this.geolocateControl);
      }

      if (this.navigationControl && this.map.hasControl(this.navigationControl)) {
        this.map.removeControl(this.navigationControl);
      }

      if (this.geolocateControl) {
        this.map.addControl(this.geolocateControl, position);
      }

      if (this.navigationControl) {
        this.map.addControl(this.navigationControl, position);
      }
    } catch (error) {
      console.error('Failed to update control positions:', error);
    }
  }

  inferSelectedCategoryIdsFromPois(
    pois: Poi[] | undefined,
    grouped: { group: GroupCategory; categories: Category[] }[] | undefined,
  ): string[] {
    if (!pois || pois.length === 0) return [];
    if (!grouped || grouped.length === 0) return [];

    const groupToCategorySet = new Map<string, Set<string>>();
    for (const g of grouped) {
      const groupId = g?.group?.id;
      if (!groupId) continue;

      const ids = new Set(
        (g.categories ?? [])
          .map((c) => c?.id)
          .filter((id): id is string => typeof id === 'string' && id.length > 0),
      );

      if (ids.size > 0) groupToCategorySet.set(groupId, ids);
    }
    if (groupToCategorySet.size === 0) return [];

    const matchedGroupIds: string[] = [];
    for (const [groupId, catSet] of groupToCategorySet.entries()) {
      const allPoisBelongToGroup = pois.every((poi) =>
        (poi.categories ?? []).some((poiCategory: PoiCategory) => {
          const id = poiCategory?.id as string | undefined;
          return typeof id === 'string' && catSet.has(id);
        }),
      );
      if (allPoisBelongToGroup) matchedGroupIds.push(groupId);
    }
    if (matchedGroupIds.length === 0) return [];

    const union = new Set<string>();
    for (const gid of matchedGroupIds) {
      const set = groupToCategorySet.get(gid);
      if (set) for (const id of set) union.add(id);
    }
    return Array.from(union);
  }

  normalize(text?: string | null): string {
    return (text ?? '')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '');
  }

  filterPois(params: {
    allPois: Poi[];
    selectedCategoryIds: string[];
    selectedCategory: Category | null;
    searchTerm: string | undefined;
    locale: string;
  }): Poi[] {
    const { allPois, selectedCategoryIds, selectedCategory, searchTerm, locale } = params;

    let base = allPois;

    if (selectedCategoryIds?.length > 0) {
      const idSet = new Set(selectedCategoryIds);
      base = base.filter((poi) => this.getPoiCategoryIds(poi).some((id) => idSet.has(id)));
    } else if (selectedCategory) {
      const singleId = selectedCategory.id;
      base = base.filter((poi) => this.getPoiCategoryIds(poi).includes(singleId));
    }

    const term = (searchTerm ?? '').trim();
    const shouldApplySearch = term.length > 0 && !selectedCategory;
    if (shouldApplySearch) {
      const normalized = this.normalize(term);
      base = base.filter((poi) => this.poiMatchesTerm(poi, normalized, locale));
    }

    return base;
  }

  getPoiCategoryIds(poi: Poi): string[] {
    const isString = (v: unknown): v is string => typeof v === 'string';
    return poi.categories?.map((c) => c?.id).filter(isString) ?? [];
  }

  poiMatchesTerm(poi: Poi, normalizedTerm: string, locale: string): boolean {
    const categoryNames =
      poi.categories?.map((c) => c.getLocalizedName(locale) ?? c.id).join(' ') ?? '';

    const searchable = [
      poi.name,
      poi.url,
      poi.modulePath,
      poi.contactPoint?.contactPerson,
      poi.location?.street,
      poi.location?.postalCode,
      poi.location?.city,
      categoryNames,
    ]
      .map((s) => this.normalize(s))
      .join(' ');

    return searchable.includes(normalizedTerm);
  }

  buildGroupedCategories(
    categories: Category[] | undefined,
  ): { group: GroupCategory; categories: Category[] }[] {
    if (!Array.isArray(categories) || categories.length === 0) return [];

    const grouped: Record<string, { group: GroupCategory; categories: Category[] }> = {};
    for (const category of categories) {
      const group = category.groupCategory;

      if (!group) continue;
      const gid = group.id;
      if (!grouped[gid]) grouped[gid] = { group, categories: [] };
      grouped[gid].categories.push(category);
    }
    return Object.values(grouped);
  }
}
