import { FormControl } from '@angular/forms';

export interface WeatherWidgetConfig {
  lat: number | null;
  lng: number | null;
}

export type WeatherWidgetForm = {
  lat: FormControl<number | null>;
  lng: FormControl<number | null>;
};
