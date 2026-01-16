import { inject, Injectable } from '@angular/core';
import { svgDefinitions } from './waste-icons';
import { DesignConfigService } from '@sw-code/urbo-core';
import { normalizeWasteType, WasteType } from '../models/waste-type.values';

@Injectable()
export class IconService {
  private readonly svgDefinitions = svgDefinitions;
  private readonly themeService = inject(DesignConfigService);

  getIcon(wasteType: WasteType): string {
    const colorPerWasteType = this.themeService.getColors().waste?.foreground;
    const iconColor = colorPerWasteType?.[wasteType] || '#000';
    const svgDefinition = this.svgDefinitions[normalizeWasteType(wasteType)];
    return IconService.replaceColorInSvg(svgDefinition, iconColor);
  }

  private static replaceColorInSvg(svg: string, color: string): string {
    if (svg && color) {
      return svg.replace(/currentColor/g, color);
    }
    return svg;
  }
}
