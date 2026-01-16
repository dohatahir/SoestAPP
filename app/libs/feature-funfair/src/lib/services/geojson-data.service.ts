import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DesignConfigService } from '@sw-code/urbo-core';
import { centerOfMass } from '@turf/turf';
import { Feature, FeatureCollection, Geometry } from 'geojson';
import { BehaviorSubject, catchError, from, Observable, of } from 'rxjs';
import { Category, CategoryGroup } from '../models/category-groups';
import { Properties } from '../models/feature.model';
import { categoryGroups } from '../models/funfair-category-data';
import { categoryIconMap } from '../models/funfair-category-icons';
import { PredefinedCategory } from '../models/funfair-category.model';
import { getMappedCategoryName } from '../shared/funfair-group-util';
import { FunfairBookmarkService } from './funfair-bookmark.service';

@Injectable({ providedIn: 'root' })
export class DataService {
  categoryGroups: CategoryGroup[] = categoryGroups;
  private readonly emptyFeatureCollection: FeatureCollection<Geometry, Properties> = {
    type: 'FeatureCollection',
    features: [],
  };
  private geojsonData?: FeatureCollection<Geometry, Properties>;
  private centroidGeoJSON?: FeatureCollection<Geometry, Properties>;

  private readonly favoritesGeoJSONSubject = new BehaviorSubject<
    FeatureCollection<Geometry, Properties>
  >(this.emptyFeatureCollection);
  private readonly filteredGeoJSONSubject = new BehaviorSubject<
    FeatureCollection<Geometry, Properties>
  >(this.emptyFeatureCollection);
  private readonly filteredCentroidGeoJSONSubject = new BehaviorSubject<
    FeatureCollection<Geometry, Properties>
  >(this.emptyFeatureCollection);

  private selectedCategory = '';
  private readonly http = inject(HttpClient);
  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly theme = inject(DesignConfigService);

  getFilteredGeoJSON(): Observable<FeatureCollection<Geometry, Properties>> {
    return this.filteredGeoJSONSubject.asObservable();
  }

  getFilteredCentroidGeoJSON(): Observable<FeatureCollection<Geometry, Properties>> {
    return this.filteredCentroidGeoJSONSubject.asObservable();
  }

  getFavoritesGeoJSON(): Observable<FeatureCollection<Geometry, Properties>> {
    return this.favoritesGeoJSONSubject.asObservable();
  }

  async getFeaturesByCategoryName(categoryName: string): Promise<Feature<Geometry, Properties>[]> {
    await this.ensureGeoJSONDataLoaded();

    if (categoryName === PredefinedCategory.favorites) {
      return this.funfairBookmarkService.getBookmarkedPOIs();
    }

    const matchedCategory = this.categoryGroups
      .flatMap((group) => group.categories)
      .find((cat) => cat.name === categoryName);

    if (!matchedCategory) {
      console.warn(`Category not found for name: ${categoryName}`);
      return [];
    }

    return this.getFeaturesByCategory(matchedCategory);
  }

  loadGeoJSON(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http
        .get<FeatureCollection<Geometry, Properties>>('/assets/feature-funfair/funfair.json')
        .pipe(
          catchError((error) => {
            console.error('Failed to load GeoJSON data:', error);
            const emptyFeatureCollection: FeatureCollection<Geometry, Properties> = {
              type: 'FeatureCollection',
              features: [],
            };
            return of(emptyFeatureCollection);
          }),
        )
        .subscribe({
          next: (data) => {
            data.features = data.features.map((feature) => {
              const mappedCategory = getMappedCategoryName(feature.properties?.['category'] || '');
              return {
                ...feature,
                properties: {
                  ...feature.properties,
                  id: feature.properties?.['id'].toString(),
                  name: feature.properties?.['name'] || mappedCategory,
                  description: feature.properties?.['description'] || '',
                  category: mappedCategory,
                  darkMode: this.theme.is('dark'),
                },
              };
            });

            this.geojsonData = data;
            this.computeCentroids();
            this.filterGeoJSON();
            this.loadFavoritesGeoJSON();
            resolve();
          },
          error: (error) => {
            console.error('Error loading GeoJSON:', error);
            reject(new Error(error instanceof Error ? error.message : String(error)));
          },
        });
    });
  }

  setSelectedCategories(categories: string): void {
    this.selectedCategory = categories;
    this.filterGeoJSON();
  }

  async ensureGeoJSONDataLoaded(): Promise<void> {
    if (!this.geojsonData) {
      await this.loadGeoJSON();
    }
  }

  async getFeatureById(id: string): Promise<Feature<Geometry, Properties> | undefined> {
    if (!this.geojsonData) {
      await this.loadGeoJSON();
    }

    return this.geojsonData?.features.find((feature) => feature.properties?.['id'] === id);
  }

  async getFeaturesByCategory(category: Category): Promise<Feature<Geometry, Properties>[]> {
    await this.ensureGeoJSONDataLoaded();
    return (
      this.geojsonData?.features.filter((feature) =>
        category.name.includes(feature.properties?.['category']),
      ) ?? []
    );
  }

  async searchFeaturesByValues(searchTerm: string): Promise<Feature<Geometry, Properties>[]> {
    await this.ensureGeoJSONDataLoaded();

    const term = (searchTerm ?? '').toString().trim().toLowerCase();
    if (!term) {
      return this.geojsonData?.features ?? [];
    }

    return (
      this.geojsonData?.features?.filter((feature) => {
        const p = feature.properties ?? {};
        const name = (p['name'] ?? '').toString().toLowerCase();
        const category = (p['category'] ?? '').toString().toLowerCase();
        const standNr = (p['Stand_Nr'] ?? p['stand_nr'] ?? '').toString().toLowerCase();
        const description = (p['description'] ?? '').toString().toLowerCase();

        return (
          name.includes(term) ||
          category.includes(term) ||
          standNr.includes(term) ||
          description.includes(term)
        );
      }) ?? []
    );
  }

  getFeaturesByCategoryName$(categoryName: string): Observable<Feature<Geometry, Properties>[]> {
    return from(this.getFeaturesByCategoryName(categoryName));
  }

  private getIconForFeature(feature: Feature<Geometry, Properties>): string {
    const categoryIcon = feature.properties?.['categoryIcon'] as keyof typeof categoryIconMap;
    const isDisabled = feature.properties?.['isDisabled'];

    if (categoryIcon && categoryIconMap[categoryIcon]) {
      return categoryIconMap[categoryIcon] + (isDisabled ? '-disabled' : '');
    }

    return (
      this.getIconNameForCategory(feature.properties['category']) + (isDisabled ? '-disabled' : '')
    );
  }

  private computeCentroids(): void {
    const centroidFeatures: Feature<Geometry, Properties>[] = [];

    if (this.geojsonData?.features) {
      for (const feature of this.geojsonData.features) {
        if (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon') {
          const centroidPoint = centerOfMass(feature, {
            properties: feature.properties,
          });

          centroidPoint.properties = {
            ...centroidPoint.properties,
            icon: this.getIconForFeature(feature),
          };

          centroidFeatures.push(centroidPoint as Feature<Geometry, Properties>);
        }
      }
    }

    this.centroidGeoJSON = {
      type: 'FeatureCollection',
      features: centroidFeatures,
    };
    this.filteredCentroidGeoJSONSubject.next(this.centroidGeoJSON);
  }

  private filterGeoJSON(): void {
    let fillColor: string;
    if (!this.geojsonData || !this.centroidGeoJSON) {
      return;
    }

    const filteredFeatures = this.geojsonData.features.map((feature) => {
      const isSelected =
        this.selectedCategory.includes(PredefinedCategory.all) ||
        this.selectedCategory.includes(PredefinedCategory.favorites) ||
        this.selectedCategory.includes(feature.properties?.['category']);

      fillColor = this.getFillColor(isSelected ? 'primary' : 'secondary', feature.properties);

      return {
        ...feature,
        properties: {
          ...feature.properties,
          isDisabled: !isSelected,
          fillColor,
        },
      };
    });

    const filteredCentroidFeatures = this.centroidGeoJSON.features.map((feature) => {
      const featureSourceCategory = feature.properties?.['category'] || '';
      const isSelected =
        this.selectedCategory.includes(PredefinedCategory.all) ||
        this.selectedCategory.includes(PredefinedCategory.favorites) ||
        this.getSourceCategoriesFromSelectedCategories().includes(featureSourceCategory);

      fillColor = this.getFillColor(isSelected ? 'primary' : 'secondary', feature.properties);

      return {
        ...feature,
        properties: {
          ...feature.properties,
          isDisabled: !isSelected,
          fillColor,
        },
      };
    });

    this.filteredGeoJSONSubject.next({
      ...this.geojsonData,
      features: filteredFeatures,
    });

    this.filteredCentroidGeoJSONSubject.next({
      ...this.centroidGeoJSON,
      features: filteredCentroidFeatures,
    });
  }

  private getSourceCategoriesFromSelectedCategories(): string[] {
    const selectedCategory = this.selectedCategory;
    for (const group of this.categoryGroups) {
      for (const category of group.categories) {
        if (category.name === selectedCategory) {
          return category.sourceCategories;
        }
      }
    }
    return [];
  }

  getIconNameForCategory(categoryName: string): string {
    for (const group of this.categoryGroups) {
      for (const category of group.categories) {
        if (category.name === categoryName) {
          return category.icon;
        }
      }
    }
    return '';
  }

  private loadFavoritesGeoJSON(): void {
    const favorites = this.funfairBookmarkService.getBookmarkedPOIs();
    const favoriteFeatures = this.geojsonData?.features.filter((feature) =>
      favorites.some((fav) => fav.properties?.['id'] === feature.properties?.['id']),
    );

    this.favoritesGeoJSONSubject.next({
      type: 'FeatureCollection',
      features: favoriteFeatures ?? [],
    });
  }

  getAllSourceCategories(): string[] {
    return this.categoryGroups.flatMap((group) =>
      group.categories.map((category) => category.name),
    );
  }

  getFillColor(style: 'primary' | 'secondary', properties: Properties): string {
    return {
      primary: this.theme.select({
        light: properties['primary_fill_light'],
        dark: properties['primary_fill_dark'],
      }),
      secondary: this.theme.select({
        light: properties['secondary_fill_light'],
        dark: properties['secondary_fill_dark'],
      }),
    }[style];
  }
}
