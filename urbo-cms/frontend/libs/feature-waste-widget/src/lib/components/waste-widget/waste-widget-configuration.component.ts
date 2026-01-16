import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { take } from 'rxjs';
import { MessageService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteSelectEvent,
  AutoComplete,
} from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { WasteAdapter, WasteLocation } from '@sw-code/urbo-cms-feature-waste';

@Component({
  selector: 'urbo-cms-waste-widget-configuration',
  templateUrl: './waste-widget-configuration.component.html',
  standalone: true,
  imports: [AutoComplete, Button, Toast, UIModule],
})
export class WasteWidgetConfigurationComponent implements OnInit {
  configurationFormGroup: FormGroup;

  streetSearchSuggestions: WasteLocation[] = [];
  isLoadingStreetSuggestions = false;

  private readonly formBuilder = inject(FormBuilder);
  private readonly wasteAdapter = inject(WasteAdapter);
  private readonly messageService = inject(MessageService);
  private readonly dynamicDialogRef = inject(DynamicDialogRef);
  private readonly dynamicDialogConfig = inject(DynamicDialogConfig);

  constructor() {
    this.configurationFormGroup = this.formBuilder.group({
      wasteLocationId: [null, Validators.required],
      selectedWasteLocation: [null],
    });
  }

  ngOnInit(): void {
    this.initializeConfigurationFromDialogData();
  }

  private initializeConfigurationFromDialogData(): void {
    const persistedWasteLocationIdRawValue = this.dynamicDialogConfig.data?.filter;
    if (!persistedWasteLocationIdRawValue) return;

    const persistedWasteLocationId = String(persistedWasteLocationIdRawValue).trim();
    if (!persistedWasteLocationId) return;

    this.configurationFormGroup.patchValue({ wasteLocationId: persistedWasteLocationId });

    this.resolvePersistedWasteLocationForDisplay(persistedWasteLocationId);
  }

  private resolvePersistedWasteLocationForDisplay(wasteLocationId: string): void {
    this.isLoadingStreetSuggestions = true;

    this.wasteAdapter
      .getWaste(1, 20, wasteLocationId)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          const resolvedWasteLocation =
            response.content.find((wasteLocation) => wasteLocation.id === wasteLocationId) ?? null;

          this.configurationFormGroup.patchValue({
            selectedWasteLocation: resolvedWasteLocation,
          });

          this.isLoadingStreetSuggestions = false;
        },
        error: () => {
          this.isLoadingStreetSuggestions = false;
        },
      });
  }

  onStreetSearch(event: AutoCompleteCompleteEvent): void {
    const searchTerm = event.query.trim();

    if (!searchTerm) {
      this.streetSearchSuggestions = [];
      return;
    }

    this.isLoadingStreetSuggestions = true;

    this.wasteAdapter
      .getWaste(1, 20, searchTerm)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          this.streetSearchSuggestions = response.content;
          this.isLoadingStreetSuggestions = false;
        },
        error: () => {
          this.isLoadingStreetSuggestions = false;
          this.streetSearchSuggestions = [];

          this.messageService.add({
            severity: 'error',
            summary: 'Suche fehlgeschlagen',
            detail: 'Die Straßen konnten nicht geladen werden.',
            life: 5000,
          });
        },
      });
  }

  onStreetSelected(event: AutoCompleteSelectEvent): void {
    const selectedWasteLocation = event.value as WasteLocation;

    this.configurationFormGroup.patchValue({
      wasteLocationId: selectedWasteLocation.id,
      selectedWasteLocation: selectedWasteLocation,
    });
  }

  testConfiguration(): void {
    const selectedWasteLocation = this.selectedWasteLocation;
    if (!selectedWasteLocation?.street) return;

    this.wasteAdapter
      .getWasteDetailByIdAndStreet(selectedWasteLocation.street)
      .pipe(take(1))
      .subscribe({
        next: (wasteLocations) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Test erfolgreich',
            detail: `Für „${selectedWasteLocation.street}“ wurden ${wasteLocations.length} Einträge gefunden.`,
            life: 5000,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Test fehlgeschlagen',
            detail: 'Die Abfuhrdaten konnten nicht geladen werden.',
            life: 5000,
          });
        },
      });
  }

  confirmConfiguration(): void {
    const persistedWasteLocationId = this.configurationFormGroup.get('wasteLocationId')?.value as
      | string
      | null;

    if (!persistedWasteLocationId) return;

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Konfiguration des Waste-Widgets wurde gespeichert.',
      life: 3000,
    });

    this.dynamicDialogRef.close(persistedWasteLocationId);
  }

  formatWasteLocationLabel(wasteLocation?: WasteLocation): string {
    if (!wasteLocation) return '';
    return wasteLocation.city
      ? `${wasteLocation.street} (${wasteLocation.city})`
      : wasteLocation.street;
  }

  get selectedWasteLocation(): WasteLocation | null {
    return this.configurationFormGroup.get('selectedWasteLocation')?.value ?? null;
  }
}
