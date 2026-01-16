import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { OpnvWidgetConfig } from '../../models/opnv-widget-config.model';
import { sanitizeURLSync } from 'url-sanitizer';

@Component({
  selector: 'urbo-cms-opnv-widget-configuration',
  templateUrl: './opnv-widget-configuration.component.html',
  imports: [UIModule, ReactiveFormsModule],
})
export class OpnvWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly sanitizer = inject(DomSanitizer);

  constructor() {
    this.configForm = this.fb.group({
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

    const url = this.toNullableString(cfg?.url);

    this.configForm.patchValue({ url });
  }

  private safeParseFilter(filter: string): Partial<OpnvWidgetConfig> | null {
    if (!filter) {
      return null;
    }

    try {
      return JSON.parse(filter) as Partial<OpnvWidgetConfig>;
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

  confirmConfiguration(): void {
    if (this.configForm.invalid) {
      this.showValidationWarning('Validierung', 'Bitte Titel und URL der Webseite angeben.');
      return;
    }

    const { url } = this.configForm.getRawValue();

    const filterString = JSON.stringify({
      url,
    } satisfies OpnvWidgetConfig);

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
