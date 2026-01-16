import { inject, Injectable } from '@angular/core';
import { FeedItemLayoutType, ModuleInfo } from '@sw-code/urbo-core';
import {
  NormalizedWasteType,
  normalizeWasteType,
  validateWasteType,
  Waste,
  WASTE_BIN_CARD_COMPONENT,
  WASTE_MODULE_INFO,
  WasteDate,
  WasteFeedItem,
  WasteType,
  WasteUpcoming,
} from '@sw-code/urbo-feature-waste';
import { IndexesWasteCollectionLocationsSearchPost200Response } from '@sw-code/urbo-search-api';
import { UpcomingWasteProjection, WasteDateDTO } from '@sw-code/urbo-backend-api';

@Injectable({ providedIn: 'root' })
export class WasteMapper {
  private readonly wasteModuleInfo = inject<ModuleInfo>(WASTE_MODULE_INFO);
  private readonly cardComponent = inject(WASTE_BIN_CARD_COMPONENT);

  mapToWasteUpcoming(waste: UpcomingWasteProjection): WasteUpcoming {
    const upcomingDatesByType: Record<WasteType, Array<WasteDate>> = {
      YELLOW_BAG: [],
      DIAPER_WASTE: [],
      RESIDUAL_WASTE: [],
      BIOWASTE: [],
      CHRISTMAS_TREE: [],
      RESIDUAL_WASTE_4WEEKLY: [],
      RESIDUAL_WASTE_14DAILY: [],
      WASTEPAPER: [],
    };

    if (waste.upcomingDatesByType) {
      Object.keys(waste.upcomingDatesByType).forEach((wasteTypeKey) => {
        const mappedWasteTypeKey = this.toNormalizedWasteType(wasteTypeKey);

        const dates = waste.upcomingDatesByType?.[wasteTypeKey] ?? [];
        const mappedDates = dates.map((date: WasteDateDTO) => {
          const mappedWasteType = this.toNormalizedWasteType(date.wasteType);

          return {
            id: date.id,
            date: date.date,
            wasteType: mappedWasteType,
          };
        });

        if (upcomingDatesByType[mappedWasteTypeKey]) {
          upcomingDatesByType[mappedWasteTypeKey] = [
            ...upcomingDatesByType[mappedWasteTypeKey],
            ...mappedDates,
          ];
        } else {
          upcomingDatesByType[mappedWasteTypeKey] = mappedDates;
        }
      });
    }

    return {
      allUpcomingDates: (waste.allUpcomingDates || []).map((date: WasteDateDTO) => {
        const mappedWasteTypeKey = this.toNormalizedWasteType(date.wasteType);

        return {
          id: date.id,
          date: date.date,
          wasteType: mappedWasteTypeKey,
        };
      }),
      upcomingDatesByType,
    };
  }

  mapToWasteArray(
    wasteResponseArray: IndexesWasteCollectionLocationsSearchPost200Response,
  ): Waste[] {
    return (
      wasteResponseArray.hits?.map((wasteResponse) => ({
        id: wasteResponse.id,
        city: wasteResponse.city,
        street: wasteResponse.street,
        wasteDates: wasteResponse.wasteDates.map((date) => {
          const mappedWasteTypeKey = this.toNormalizedWasteType(date.wasteType);

          return {
            id: date.id,
            date: date.date,
            wasteType: mappedWasteTypeKey,
          };
        }),
      })) || []
    );
  }

  mapToFeedItemArray(
    todayWaste: UpcomingWasteProjection,
    wasteUpcoming: WasteUpcoming,
  ): WasteFeedItem[] {
    return (
      todayWaste.allUpcomingDates?.map((wasteDateDto: WasteDateDTO) => {
        const mappedWasteTypeKey = this.toNormalizedWasteType(wasteDateDto.wasteType);

        const wasteDate = {
          id: wasteDateDto.id,
          date: wasteDateDto.date,
          wasteType: mappedWasteTypeKey,
        };

        return {
          id: wasteDateDto.id,
          moduleId: this.wasteModuleInfo.id,
          moduleName: 'feature_waste.module_name_singular',
          pluralModuleName: 'feature_waste.module_name',
          baseRoutePath: this.wasteModuleInfo.baseRoutingPath,
          icon: this.wasteModuleInfo.icon,
          title: '',
          wasteDate,
          nextCollectionDate: this.getNextCollectionDate(wasteUpcoming, wasteDateDto.wasteType, 1),
          creationDate: new Date(),
          cardComponent: this.cardComponent,
          forYouComponent: this.cardComponent,
          layoutType: FeedItemLayoutType.card,
          relevancy: 1,
        };
      }) || []
    );
  }

  getNextCollectionDate(wasteUpcoming: WasteUpcoming, wasteType: string, index: number): string {
    const mappedWasteType = this.toNormalizedWasteType(wasteType);
    const upcomingDates = wasteUpcoming.upcomingDatesByType?.[mappedWasteType];
    return upcomingDates?.[index]?.date ?? '';
  }

  private toNormalizedWasteType(wasteTypeName: string): NormalizedWasteType {
    const wasteType = validateWasteType(wasteTypeName);
    return normalizeWasteType(wasteType);
  }
}
