import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'distanceFormat',
  standalone: true,
})
export class DistanceFormatPipe implements PipeTransform {
  transform(value: number | undefined): number {
    if (value === null || value === undefined) {
      return 0;
    }

    const isMetric = value < 1000;
    const formattedValue = isMetric ? value : value / 1000;
    return Math.round(formattedValue);
  }
}
