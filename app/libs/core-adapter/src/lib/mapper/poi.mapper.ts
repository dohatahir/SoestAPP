import { Type } from 'photoswipe';
import { MappedCategoryDto, PoiLocationDto, PoiResponseDto } from '@sw-code/urbo-backend-api';
import {
  CustomIcon,
  FeedItem,
  FeedItemLayoutType,
  IFeedCardComponent,
  Poi,
  PoiCategory,
  PoiContactPoint,
  PoiLocation,
  PoiWithDistance,
  StorageKeyType,
} from '@sw-code/urbo-core';

const isNaLike = (v?: string | null): boolean =>
  !!v && /^\s*(n\/a|na|not\s+available)\s*$/i.test(v);

const sanitizeOrEmpty = (v?: string | null): string => sanitizeString(v) ?? '';

const sanitizeString = <T extends string | undefined | null>(v: T): string | undefined => {
  if (v == null) return undefined;
  const trimmed = String(v).trim();
  if (!trimmed || isNaLike(trimmed)) return undefined;
  return trimmed;
};

export const mapPoi = (dto: PoiResponseDto): Poi => {
  const categories = dto.categories?.map(mapPoiCategory) ?? [];

  const location = mapPoiLocation(dto.location);
  const contactPoint = mapPoiContactPoint(dto);

  return new Poi({
    id: dto.id,
    name: dto.name,
    description: dto.description,
    images: [
      {
        description: dto.image?.description,
        highRes: dto.image?.highRes,
        imageSource: dto.image?.imageSource,
        thumbnail: dto.image?.thumbnail,
        copyrightHolder: dto.image?.copyrightHolder,
      },
    ],
    url: dto.url ?? '',
    location,
    contactPoint,
    dateModified: dto.dateModified,
    categories,
  });
};

export const mapPoiCategory = (dto: MappedCategoryDto): PoiCategory => {
  const { customIcon, colors, id, localizedNames, sourceCategory } = dto;
  const customIconObject = new CustomIcon(
    customIcon?.filename ?? 'location_on',
    colors?.lightThemeHexColor ?? undefined,
    colors?.darkThemeHexColor ?? undefined,
  );

  return new PoiCategory(
    id ?? '',
    localizedNames ?? [],
    customIconObject,
    StorageKeyType.CORE_MAP,
    sourceCategory,
  );
};

export const mapPoiLocation = (dto: PoiLocationDto): PoiLocation =>
  new PoiLocation(
    dto.coordinates,
    sanitizeString(dto.street) ?? undefined,
    sanitizeString(dto.postalCode) ?? undefined,
    sanitizeString(dto.city) ?? undefined,
  );

export const mapPoiContactPoint = (dto: PoiResponseDto): PoiContactPoint =>
  new PoiContactPoint(
    sanitizeOrEmpty(dto.contactPoint?.email),
    sanitizeOrEmpty(dto.contactPoint?.telephone),
    sanitizeOrEmpty(dto.contactPoint?.contactPerson),
  );

export const mapPoiWithDistance = (dto: PoiResponseDto, distance?: number): PoiWithDistance => {
  const poi = mapPoi(dto);
  return new PoiWithDistance(poi, distance);
};

export const createFeedItem = (
  poi: Poi,
  components: {
    forYouComponent: Type<IFeedCardComponent<FeedItem>>;
    cardComponent: Type<IFeedCardComponent<FeedItem>>;
  },
): FeedItem => ({
  id: poi.id,
  icon: 'map',
  moduleId: 'map',
  baseRoutePath: 'map',
  moduleName: 'tabs.map.title',
  pluralModuleName: 'tabs.map.title',
  relevancy: 0,
  title: poi.name,
  creationDate: new Date(poi.dateModified),
  cardComponent: components.cardComponent,
  forYouComponent: components.forYouComponent,
  layoutType: FeedItemLayoutType.card,
});
