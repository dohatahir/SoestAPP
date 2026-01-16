import { CategoryResponseDto, CategoryGroupResponseDto } from '@sw-code/urbo-backend-api';
import { Category, CustomIcon, GroupCategory, StorageKeyType } from '@sw-code/urbo-core';

export const mapCategory = (dto: CategoryResponseDto): Category =>
  new Category({
    id: dto.id,
    sourceCategories: dto.sourceCategories,
    storageKeyType: StorageKeyType.CORE_MAP,
    localizedNames: dto.localizedNames,
    customIcon: new CustomIcon(
      dto.customIcon?.filename ?? 'location_on',
      dto.colors?.lightThemeHexColor ?? undefined,
      dto.colors?.darkThemeHexColor ?? undefined,
    ),

    moduleInfo: undefined,
    source: 'API',
    groupCategory: dto.categoryGroup ? mapGroupCategory(dto.categoryGroup) : undefined,
  });

export const mapGroupCategory = (dto: CategoryGroupResponseDto): GroupCategory =>
  new GroupCategory(
    dto.id,
    dto.localizedNames,
    StorageKeyType.CORE_MAP,
    new CustomIcon(
      dto.icon?.filename,
      dto.colors?.lightThemeHexColor,
      dto.colors?.darkThemeHexColor,
    ),
  );
