import { WasteType } from './waste-type.values';

export interface Waste {
  id: string;
  city: string;
  street: string;
  wasteDates: Array<WasteDate>;
}

export class WasteUpcoming {
  static readonly getDefaultWasteTypes: Array<WasteType> = [
    'WASTEPAPER',
    'YELLOW_BAG',
    'BIOWASTE',
    'RESIDUAL_WASTE',
    'CHRISTMAS_TREE',
  ];
  static readonly getDefaultWasteTypesIndividual: Array<WasteType> = [
    'WASTEPAPER',
    'YELLOW_BAG',
    'BIOWASTE',
    'RESIDUAL_WASTE_4WEEKLY',
    'CHRISTMAS_TREE',
  ];
  allUpcomingDates: Array<WasteDate> = [];
  upcomingDatesByType?: Record<WasteType, Array<WasteDate>>;
}

export interface WasteDate {
  id: string;
  date: string;
  wasteType: WasteType;
}
