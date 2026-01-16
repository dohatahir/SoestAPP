import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({
  name: 'timeFormat',
  standalone: true,
})
export class TimeFormatPipe implements PipeTransform {
  private readonly translateService = inject(TranslocoService);

  transform(time: string): string {
    const parts = time.split(':');
    const hours = parts[0];
    const minutes = parts[1];

    if (hours === '23' && minutes === '59') {
      return this.translateService.translate('ui.time-format.end_of_day');
    }

    if (parts.length < 2) {
      return time;
    }

    return `${hours}:${minutes}`;
  }
}
