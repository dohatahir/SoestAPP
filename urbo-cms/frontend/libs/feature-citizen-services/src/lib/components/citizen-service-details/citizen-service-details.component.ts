import { Component, OnInit, inject } from '@angular/core';
import { concatMap, take } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CitizenService } from '../../models/citizen-service.model';
import { CitizenServiceAdapter } from '../../citizen-service.adapter';

@Component({
  selector: 'urbo-cms-citizen-services-details',
  templateUrl: './citizen-service-details.component.html',
  standalone: false,
})
export class CitizenServiceDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly citizenServiceService = inject(CitizenServiceAdapter);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  citizenService: CitizenService | null = null;
  editableFields: string[] = [];

  formGroup!: FormGroup;

  get citizenServiceId(): string {
    return this.route.snapshot.paramMap.get('id') as string;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadCitizenService();
  }

  onSubmit(): void {
    if (!this.formGroup.valid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    if (!this.citizenService) {
      return;
    }

    if (this.citizenService.editable) {
      this.updateAllFields();
    } else {
      const { visible, favorite } = this.formGroup.value;
      this.updateVisibilityAndFavorite(visible, favorite);
    }
  }

  confirmDelete(): void {
    this.confirmationService.confirm({
      message: 'Sind Sie sicher, dass Sie diesen Eintrag löschen möchten?',
      acceptLabel: 'Ja',
      rejectLabel: 'Nein',
      accept: () => this.deleteCitizenService(),
    });
  }

  private loadCitizenService(): void {
    this.citizenServiceService
      .getCitizenService(this.citizenServiceId)
      .pipe(take(1))
      .subscribe({
        next: (citizenService) => {
          this.citizenService = citizenService;
          this.setEditableFields();
          this.populateFormWithServiceData();
        },
        error: () => {
          this.showErrorAndNavigateBack('Fehler beim Laden des Bürgerservices.');
        },
      });
  }

  private updateAllFields(): void {
    if (!this.citizenService?.id) return;

    const dto = this.formGroup.getRawValue();
    this.citizenServiceService
      .updateCitizenService(this.citizenService.id, dto)
      .pipe(take(1))
      .subscribe({
        next: () => this.navigateToCitizenServiceDashboard(),
        error: () => this.showErrorAndNavigateBack('Fehler beim Aktualisieren des Bürgerservices.'),
      });
  }

  private updateVisibilityAndFavorite(visible: boolean, favorite: boolean): void {
    const id = this.citizenService?.id;
    if (!id) return;

    this.citizenServiceService
      .updateVisibility(id, visible)
      .pipe(
        concatMap(() => this.citizenServiceService.updateFavorite(id, favorite)),
        take(1),
      )
      .subscribe({
        next: () => this.navigateToCitizenServiceDashboard(),
        error: () =>
          this.showErrorAndNavigateBack(
            'Fehler beim Aktualisieren der Sichtbarkeit oder Favoritenstatus.',
          ),
      });
  }

  private deleteCitizenService(): void {
    if (!this.citizenService) return;

    this.citizenServiceService
      .deleteCitizenService(this.citizenServiceId)
      .pipe(take(1))
      .subscribe({
        next: () => this.navigateToCitizenServiceDashboard(),
        error: () => this.showErrorAndNavigateBack('Fehler beim Löschen des Bürgerservices.'),
      });
  }

  private initializeForm(): void {
    this.formGroup = this.fb.group({
      title: [{ value: '', disabled: !this.isFieldEditable('title') }, Validators.required],
      description: [
        { value: '', disabled: !this.isFieldEditable('description') },
        Validators.required,
      ],
      url: [
        { value: '', disabled: !this.isFieldEditable('url') },
        [Validators.required, Validators.pattern(/^(http|https):\/\/[^ "]+$/)],
      ],
      visible: [{ value: true, disabled: !this.isFieldEditable('visible') }],
      favorite: [{ value: false, disabled: !this.isFieldEditable('favorite') }],
    });
  }

  private populateFormWithServiceData(): void {
    if (!this.citizenService) return;

    this.setControlState('title', this.isFieldEditable('title'));
    this.setControlState('description', this.isFieldEditable('description'));
    this.setControlState('url', this.isFieldEditable('url'));
    this.setControlState('visible', this.isFieldEditable('visible'));
    this.setControlState('favorite', this.isFieldEditable('favorite'));

    this.formGroup.patchValue({
      title: this.citizenService.title,
      description: this.citizenService.description,
      url: this.citizenService.url,
      visible: this.citizenService.visibility,
      favorite: this.citizenService.favorite,
    });
  }

  private setControlState(controlName: string, enabled: boolean): void {
    const ctrl = this.formGroup.get(controlName);
    if (!ctrl) return;
    if (enabled) ctrl.enable({ emitEvent: false });
    else ctrl.disable({ emitEvent: false });
  }

  private setEditableFields(): void {
    if (this.citizenService?.editable) {
      this.editableFields = ['title', 'description', 'url', 'visible', 'favorite'];
    } else {
      this.editableFields = ['visible', 'favorite'];
    }
  }

  private isFieldEditable(field: string): boolean {
    if (this.citizenService?.editable) return true;
    return this.editableFields.includes(field);
  }

  private showErrorAndNavigateBack(message: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Fehler',
      detail: message,
    });
    this.navigateToCitizenServiceDashboard();
  }

  private navigateToCitizenServiceDashboard(): void {
    void this.router.navigate(['/citizen-services']);
  }
}
