import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { take } from 'rxjs';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { MediaResponse } from '@sw-code/urbo-cms-stele-api';
import { MediaPickerComponent, SteleAdapter } from '@sw-code/urbo-cms-feature-stele';
import { WebsiteWidgetConfig } from '../../models/website-widget-config.model';
import { sanitizeURLSync } from 'url-sanitizer';

@Component({
  selector: 'urbo-cms-website-widget-configuration',
  templateUrl: './website-widget-configuration.component.html',
  imports: [UIModule, ReactiveFormsModule, MediaPickerComponent],
})
export class WebsiteWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;

  image: MediaResponse | null = null;
  imageUploadInProgress = false;

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly steleAdapter = inject(SteleAdapter);

  constructor() {
    this.configForm = this.fb.group({
      title: this.fb.control<string | null>(null, {
        validators: [Validators.required, Validators.maxLength(120)],
      }),
      url: this.fb.control<string | null>(null, {
        validators: [Validators.required, Validators.maxLength(500)],
      }),
    });
  }

  ngOnInit(): void {
    this.initializeFormFromDialogFilter();
  }

  private initializeFormFromDialogFilter(): void {
    const filter = this.dialogConfig.data?.filter;
    const cfg = this.safeParseFilter(filter);

    const title = this.toNullableString(cfg?.title);
    const url = this.toNullableString(cfg?.url);
    const image = cfg?.image as MediaResponse | undefined;

    this.configForm.patchValue({ title, url });
    this.image = image ?? null;
  }

  private safeParseFilter(filter: string): Partial<WebsiteWidgetConfig> | null {
    if (!filter) {
      return null;
    }

    try {
      return JSON.parse(filter) as Partial<WebsiteWidgetConfig>;
    } catch {
      return null;
    }
  }

  private toNullableString(value: unknown): string | null {
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
  }

  get safePreviewUrl(): SafeResourceUrl | null {
    const sanitized = sanitizeURLSync(this.configForm.value.url, {
      only: ['http', 'https'],
    });

    if (!sanitized) {
      return null;
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(sanitized.toString());
  }

  onImageUpload(file: File): void {
    this.imageUploadInProgress = true;

    this.steleAdapter
      .uploadFile(file)
      .pipe(take(1))
      .subscribe({
        next: (response: { url: string; filename: string }) => {
          this.image = {
            url: response.url,
            type: file.type,
            filename: response.filename,
          };

          this.imageUploadInProgress = false;

          this.messageService.add({
            severity: 'success',
            summary: 'Bild hochgeladen',
            detail: `„${response.filename}" wurde erfolgreich hochgeladen.`,
          });
        },
        error: () => {
          this.imageUploadInProgress = false;

          this.messageService.add({
            severity: 'error',
            summary: 'Fehler beim Hochladen',
            detail: 'Das Bild konnte nicht hochgeladen werden.',
          });
        },
      });
  }

  onImageRemove(): void {
    this.image = null;
  }

  confirmConfiguration(): void {
    if (this.configForm.invalid) {
      this.showValidationWarning('Validierung', 'Bitte Titel und URL der Webseite angeben.');
      return;
    }

    const { title, url } = this.configForm.getRawValue();

    const filterString = JSON.stringify({
      title,
      url,
      image: this.image,
    } satisfies WebsiteWidgetConfig);

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Konfiguration des Website-Widgets wurde gespeichert.',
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
