import { Type } from '@angular/core';
import { Category, Language } from './category.model';
import { FeedItem, FeedItemLayoutType, IFeedCardComponent, Image } from './feed-item.model';
import { Feature } from 'geojson';
import { TranslatableString } from './translatable-string.model';
import { CustomIcon } from './custom-icon';
import { StorageKeyType } from '../enums/storage-key.type';
import { PerTheme, selectByTheme, ThemeName } from '../services/design/theme';

export class Poi {
  id: string;
  name: string;
  translatableName?: TranslatableString;
  description?: string;
  images: Image[];
  url?: string;
  location: PoiLocation;
  contactPoint: PoiContactPoint;
  dateModified: string;
  categories: PoiCategory[];
  modulePath?: string;
  distance?: number;
  accesbilityFeatures?: string[];
  additionalInfo?: string;
  additionalAttributes?: Map<string, string>;

  constructor(options: PoiOptions) {
    this.id = options.id;
    this.name = options.name;
    this.description = options.description;
    this.images = options.images;
    this.translatableName = options.translatableName;
    this.url = options.url;
    this.location = options.location;
    this.contactPoint = options.contactPoint;
    this.dateModified = options.dateModified;
    this.categories = options.categories;
    this.modulePath = options.modulePath;
    this.accesbilityFeatures = options.accesbilityFeatures;
    this.additionalInfo = options.additionalInfo;
    this.additionalAttributes = options.additionalAttributes;
  }

  static toGeoJSONFeatures(
    pois: Poi[],
    selectedCategory: Category | null,
    currentLocale: string,
    iconFallbackColor: PerTheme<string>,
    selectedPoiId: string | undefined,
    theme: ThemeName,
    isSimpleMarker = false,
  ): Feature[] {
    return pois.map((poi) => {
      let backgroundColor: string;
      const isSelected = poi.id === selectedPoiId;
      const category = poi.categories?.[0];
      const customIcon = category?.customIcon;

      const statusBackgroundColor = selectedCategory
        ? poi.categories.find((cat) => cat.id === selectedCategory.id)?.selectedIconBackground
        : null;

      if (customIcon) {
        backgroundColor =
          selectByTheme(theme, customIcon.color) || selectByTheme(theme, iconFallbackColor);
      } else {
        backgroundColor = selectByTheme(theme, iconFallbackColor);
      }

      const iconColor = selectedCategory
        ? (statusBackgroundColor ?? backgroundColor)
        : backgroundColor;

      let iconKey: string;
      if (isSimpleMarker) {
        iconKey = customIcon?.fileName
          ? `simple_${customIcon.fileName}|${iconColor}`
          : `simple_location_on|${iconColor}`;
      } else {
        iconKey = customIcon?.fileName
          ? `${customIcon.fileName}|${iconColor}|${poi.name}`
          : `location_on|${iconColor}|${poi.name}`;
      }

      const firstCategoryId = poi.categories?.[0]?.id ?? '';

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [poi.location.coordinates.longitude, poi.location.coordinates.latitude],
        },
        properties: {
          title: selectedCategory?.getLocalizedName(currentLocale)
            ? poi.name
            : poi.categories[0]?.getLocalizedName(currentLocale),
          poiId: poi.id,
          categoryId: firstCategoryId,
          iconKey,
          backgroundColor: iconColor,
          modulePath: poi.modulePath,
          isSelected,
        },
      };
    });
  }

  static createFeedItem(
    poiWithDistance: PoiWithDistance,
    components: {
      cardComponent: Type<IFeedCardComponent<FeedItem>>;
      forYouComponent: Type<IFeedCardComponent<FeedItem>>;
    },
  ): PoiFeedItem {
    return {
      id: poiWithDistance.poi.id,
      icon: 'map',
      moduleId: 'map',
      baseRoutePath: 'map',
      moduleName: 'tabs.map.title',
      pluralModuleName: 'tabs.map.title',
      relevancy: 0,
      title: poiWithDistance.poi.name,
      street: poiWithDistance.poi.location.street,
      creationDate: new Date(poiWithDistance.poi.dateModified),
      cardComponent: components.cardComponent,
      forYouComponent: components.forYouComponent,
      categories: poiWithDistance.poi.categories,
      distance: poiWithDistance.distance,
      layoutType: FeedItemLayoutType.card,
      geoCoordinates: poiWithDistance.poi.location.coordinates,
    };
  }
}

export class PoiLocation {
  street?: string;
  postalCode?: string;
  city?: string;
  coordinates: GeoCoordinates;

  constructor(coordinates: GeoCoordinates, street?: string, postalCode?: string, city?: string) {
    this.street = street;
    this.postalCode = postalCode;
    this.city = city;
    this.coordinates = coordinates;
  }
}

export class PoiCategory {
  id?: string | null;
  sourceCategory?: string;
  localizedNames: Array<CategoryLocalization>;
  selectedIconBackground?: string;
  customIcon: CustomIcon | undefined;
  storageKeyType: StorageKeyType;

  constructor(
    id: string,
    localizedNames: Array<CategoryLocalization>,
    customIcon: CustomIcon | undefined,
    storageKeyType: StorageKeyType,
    sourceCategory?: string,
    iconBackground?: string,
  ) {
    this.id = id;
    this.sourceCategory = sourceCategory;
    this.localizedNames = localizedNames;
    this.selectedIconBackground = iconBackground;
    this.customIcon = customIcon;
    this.storageKeyType = storageKeyType;
  }

  static of(
    id: string | null,
    sourceCategory: string,
    localizedNames: Array<CategoryLocalization>,
    storageKeyType: StorageKeyType,
    iconBackground?: string,
    customIcon?: CustomIcon,
  ): PoiCategory {
    return new PoiCategory(
      id ?? '',
      localizedNames,
      customIcon,
      storageKeyType,
      sourceCategory,
      iconBackground,
    );
  }

  getLocalizedName(currentLocale: string): string | null | undefined {
    const localization = this.localizedNames.find(
      (localizedName) => localizedName.language === currentLocale.toUpperCase(),
    );
    return localization ? localization.value : this.id;
  }
}

export interface CategoryLocalization {
  value: string;
  language: Language;
}

export class PoiContactPoint {
  email: string;
  phone: string;
  contactPerson: string;

  constructor(email: string, phone: string, contactPerson: string) {
    this.email = email;
    this.phone = phone;
    this.contactPerson = contactPerson;
  }
}

export class GeoCoordinates {
  latitude: number;
  longitude: number;

  constructor(latitude: number, longitude: number) {
    this.latitude = latitude;
    this.longitude = longitude;
  }
}

export class PoiWithDistance {
  poi: Poi;
  distance?: number;

  constructor(poi: Poi, distance?: number) {
    this.poi = poi;
    this.distance = distance;
  }
}

export interface PoiFeedItem extends FeedItem {
  distance?: number;
  street?: string;
  geoCoordinates: GeoCoordinates;
  categories: PoiCategory[];
}

interface PoiOptions {
  id: string;
  name: string;
  description?: string;
  images: Image[];
  translatableName?: TranslatableString;
  url: string;
  location: PoiLocation;
  contactPoint: PoiContactPoint;
  dateModified: string;
  categories: PoiCategory[];
  modulePath?: string;
  accesbilityFeatures?: string[];
  additionalInfo?: string;
  additionalAttributes?: Map<string, string>;
}
