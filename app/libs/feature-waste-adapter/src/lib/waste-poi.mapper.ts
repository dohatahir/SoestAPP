import { MappedCategoryDto, PoiLocationDto, PoiResponseDto } from '@sw-code/urbo-backend-api';
import { Poi, PoiCategory, PoiContactPoint, PoiLocation, StorageKeyType } from '@sw-code/urbo-core';

export const mapPoi = (dto: PoiResponseDto): Poi => {
  const categories = dto.categories?.map(mapPoiCategory) ?? [];
  const location = mapPoiLocation(dto.location);
  const contactPoint = mapPoiContactPoint(dto);

  return new Poi({
    id: dto.id,
    name: dto.name,
    description: '',
    images: [],
    url: dto.url ?? '',
    location,
    contactPoint,
    dateModified: dto.dateModified,
    categories,
  });
};

export const mapPoiCategory = (dto: MappedCategoryDto): PoiCategory => {
  return new PoiCategory(
    dto.id ?? '',
    dto.localizedNames ?? [],
    undefined,
    StorageKeyType.CORE_MAP,
    dto.sourceCategory,
  );
};

export const mapPoiLocation = (dto: PoiLocationDto): PoiLocation =>
  new PoiLocation(dto.coordinates, dto.street, dto.postalCode, dto.city);

export const mapPoiContactPoint = (dto: PoiResponseDto): PoiContactPoint =>
  new PoiContactPoint(
    dto.contactPoint.email,
    dto.contactPoint.telephone,
    dto.contactPoint.contactPerson,
  );
