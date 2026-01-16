import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { NgxMapLibreGLModule } from '@maplibre/ngx-maplibre-gl';
import { WeatherWidgetConfig, WeatherWidgetForm } from '../../models/weather-widget-form';
import { MapLayerMouseEvent } from 'maplibre-gl';
import {
  WEATHER_WIDGET_UI_CONFIG,
  WeatherWidgetUiConfig,
} from '../../weather-widget-ui-config.token';
import { take } from 'rxjs';
import {
  DailyForecast,
  DefaultWeatherApiClient,
  ForecastResponse,
} from '@sw-code/urbo-cms-weather-api';

@Component({
  selector: 'urbo-cms-weather-widget-configuration',
  templateUrl: './weather-widget-configuration.component.html',
  styleUrl: './weather-widget-configuration.component.scss',
  imports: [UIModule, ReactiveFormsModule, NgxMapLibreGLModule],
})
export class WeatherWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup<WeatherWidgetForm>;

  private readonly uiConfig = inject<WeatherWidgetUiConfig | null>(WEATHER_WIDGET_UI_CONFIG, {
    optional: true,
  });

  mapStyle = this.uiConfig?.mapStyle ?? 'https://tiles.openfreemap.org/styles/liberty';
  mapCenter: [number, number] = this.uiConfig?.defaultCenter ?? [10.891667, 49.891667];
  mapZoom = this.uiConfig?.defaultZoom ?? 5;

  previewLoading = false;
  previewError: string | null = null;
  forecast: ForecastResponse | null = null;
  forecastDays: DailyForecast[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly weatherApi = inject(DefaultWeatherApiClient);

  constructor() {
    this.configForm = this.fb.group<WeatherWidgetForm>({
      lat: this.fb.control<number | null>(null, { validators: [Validators.required] }),
      lng: this.fb.control<number | null>(null, { validators: [Validators.required] }),
    });
  }

  ngOnInit(): void {
    this.initializeFormFromDialogFilter();
    this.registerMapSyncOnFormChange();
  }

  private initializeFormFromDialogFilter(): void {
    const filter = this.dialogConfig.data?.filter;

    const cfg = this.safeParseFilter(filter);

    const lat = this.toNullableNumber(cfg?.lat);
    const lng = this.toNullableNumber(cfg?.lng);

    this.configForm.patchValue({ lat, lng });

    if (lat !== null && lng !== null) {
      this.updateMapCenter(lat, lng, 12);
    }
  }

  private safeParseFilter(filter: string): Partial<WeatherWidgetConfig> | null {
    try {
      return JSON.parse(filter) as Partial<WeatherWidgetConfig>;
    } catch {
      return null;
    }
  }

  private toNullableNumber(value: unknown): number | null {
    return typeof value === 'number' ? value : null;
  }

  private registerMapSyncOnFormChange(): void {
    this.configForm.valueChanges.subscribe(({ lat, lng }) => {
      if (typeof lat === 'number' && typeof lng === 'number') {
        this.updateMapCenter(lat, lng, 12);
      }
    });
  }

  private updateMapCenter(lat: number, lng: number, zoom?: number): void {
    this.mapCenter = [lng, lat];
    if (zoom !== undefined) {
      this.mapZoom = zoom;
    }
  }

  onMapClick(event: MapLayerMouseEvent): void {
    const { lat, lng } = event.lngLat;
    this.configForm.patchValue({ lat, lng });
  }

  previewWeather(): void {
    if (this.configForm.invalid) {
      this.showValidationWarning(
        'Validierung',
        'Bitte zuerst einen gültigen Breitengrad und Längengrad angeben.',
      );
      return;
    }

    const { lat, lng } = this.configForm.getRawValue();
    if (lat == null || lng == null) {
      return;
    }

    this.resetPreviewState();

    this.weatherApi
      .weatherProxyForecastGet(lat, lng, 3)
      .pipe(take(1))
      .subscribe({
        next: (forecast) => this.handlePreviewSuccess(forecast),
        error: () => this.handlePreviewError(),
      });
  }

  private resetPreviewState(): void {
    this.previewLoading = true;
    this.previewError = null;
    this.forecast = null;
    this.forecastDays = [];
  }

  private handlePreviewSuccess(forecast: ForecastResponse): void {
    this.forecast = forecast;
    this.forecastDays = forecast.forecasts;
    this.previewLoading = false;
  }

  private handlePreviewError(): void {
    this.previewLoading = false;
    this.previewError = 'Fehler beim Laden der Vorhersage.';
  }

  confirmConfiguration(): void {
    if (this.configForm.invalid) {
      this.showValidationWarning('Validierung', 'Bitte Breitengrad und Längengrad angeben.');
      return;
    }

    const { lat, lng } = this.configForm.getRawValue();
    const filterString = JSON.stringify({ lat, lng });

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Konfiguration des Weather-Widget wurde gespeichert.',
      life: 3000,
    });

    this.dialogRef.close(filterString);
  }

  private showValidationWarning(summary: string, detail: string): void {
    this.messageService.add({
      severity: 'warn',
      summary,
      detail,
    });
  }
}
