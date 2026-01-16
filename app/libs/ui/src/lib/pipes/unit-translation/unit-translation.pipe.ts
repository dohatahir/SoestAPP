import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'unitTranslation',
  standalone: true,
})
export class UnitTranslationPipe implements PipeTransform {
  transform(value: number | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }

    return value < 1000 ? 'ui.units.meter' : 'ui.units.kilometer';
  }
}
