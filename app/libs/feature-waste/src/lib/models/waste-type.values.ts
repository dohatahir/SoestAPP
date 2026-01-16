export type WasteType = NormalizedWasteType | 'RESIDUAL_WASTE_14DAILY';

export type NormalizedWasteType =
  | 'WASTEPAPER'
  | 'YELLOW_BAG'
  | 'BIOWASTE'
  | 'RESIDUAL_WASTE'
  | 'RESIDUAL_WASTE_4WEEKLY'
  | 'DIAPER_WASTE'
  | 'CHRISTMAS_TREE';

export const WasteTypeValues = {
  Wastepaper: 'WASTEPAPER' as WasteType,
  YellowBag: 'YELLOW_BAG' as WasteType,
  Biowaste: 'BIOWASTE' as WasteType,
  ResidualWaste: 'RESIDUAL_WASTE' as WasteType,
  ResidualWaste4Weekly: 'RESIDUAL_WASTE_4WEEKLY' as WasteType,
  ResidualWaste14Daily: 'RESIDUAL_WASTE_14DAILY' as WasteType,
  DiaperWaste: 'DIAPER_WASTE' as WasteType,
  ChristmasTree: 'CHRISTMAS_TREE' as WasteType,
};

export function validateWasteType(wasteType: string): WasteType {
  const knownWasteTypes = Object.values(WasteTypeValues).map((t) => t.toString());
  if (knownWasteTypes.includes(wasteType)) {
    return wasteType as WasteType;
  } else {
    throw new Error('Invalid waste type: ' + wasteType);
  }
}

export function normalizeWasteType(wasteType: WasteType): NormalizedWasteType {
  return wasteType === 'RESIDUAL_WASTE_14DAILY' ? 'RESIDUAL_WASTE' : wasteType;
}
