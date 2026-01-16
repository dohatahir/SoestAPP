import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { take } from 'rxjs';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { UIModule } from '@sw-code/urbo-cms-ui';
import {
  Media,
  SteleAdapter,
  MediaListPickerComponent,
  FileUtils,
} from '@sw-code/urbo-cms-feature-stele';
import { PosterWidgetConfig } from '../../models/poster-widget-config.model';
import { OrderListModule } from 'primeng/orderlist';

type UploadResponse = { url: string; filename: string };

@Component({
  selector: 'urbo-cms-poster-widget-configuration',
  templateUrl: './poster-widget-configuration.component.html',
  standalone: true,
  imports: [UIModule, ReactiveFormsModule, MediaListPickerComponent, OrderListModule],
})
export class PosterWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;

  items: Media[] = [];
  selectedItems: Media[] = [];
  editingUrl: string | null = null;
  editValue = '';

  uploadInProgress = false;

  readonly accept = 'image/*,application/pdf,video/mp4';
  readonly maxFileSize = 50_000_000;

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly steleAdapter = inject(SteleAdapter);

  private static readonly ALLOWED_MIME_TYPES = new Set<string>([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'video/mp4',
  ]);

  private static readonly ALLOWED_EXTENSIONS = new Set<string>([
    '.pdf',
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.mp4',
  ]);

  constructor() {
    this.configForm = this.buildForm();
  }

  ngOnInit(): void {
    this.initializeFromFilter();
  }

  onAdd(file: File): void {
    if (!this.isAllowedFile(file)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Dateityp nicht erlaubt',
        detail: 'Erlaubt: PDF, JPG/JPEG, PNG, GIF, MP4.',
      });
      return;
    }

    this.setUploadInProgress(true);

    this.steleAdapter
      .uploadFile(file)
      .pipe(take(1))
      .subscribe({
        next: (res: UploadResponse) => this.handleUploadSuccess(file, res),
        error: () => this.handleUploadError(),
      });
  }

  onRemove(index: number): void {
    const removed = this.items.at(index);
    if (!removed) return;

    this.items = this.items.filter((_, i) => i !== index);
    this.reconcileSelection();

    this.messageService.add({
      severity: 'info',
      summary: 'Entfernt',
      detail: `„${removed.filename}“ wurde entfernt.`,
      life: 2000,
    });
  }

  startEdit(item: Media): void {
    this.editingUrl = item.url;
    this.editValue = (item.name || item.originalFilename || item.filename || '').trim();
  }

  onEditInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.editValue = target?.value ?? '';
  }

  get isEditing(): boolean {
    return this.editingUrl !== null;
  }

  commitEdit(): void {
    if (!this.editingUrl) return;

    const url = this.editingUrl;
    const nextName = this.editValue.trim();

    this.items = this.items.map((item) =>
      item.url === url
        ? {
            ...item,
            name: nextName.length ? nextName : item.originalFilename || item.filename,
          }
        : item,
    );

    this.restoreSelection([...this.selectedItems]);

    this.editingUrl = null;
    this.editValue = '';
  }

  cancelEdit(): void {
    this.editingUrl = null;
    this.editValue = '';
  }

  onItemsReordered(next: Media[]): void {
    const previousSelection = [...this.selectedItems];
    this.items = [...next];
    this.restoreSelection(previousSelection);
  }

  confirmConfiguration(): void {
    if (!this.isFormValid()) return;

    const filterString = this.buildFilterString();

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Konfiguration des Aushänge-Widgets wurde gespeichert.',
      life: 3000,
    });

    this.dialogRef.close(filterString);
  }

  private buildForm(): FormGroup {
    return this.fb.group({
      title: this.fb.control<string | null>(null, [Validators.required, Validators.maxLength(120)]),
    });
  }

  private restoreSelection(previous: Media[]): void {
    if (!previous.length) {
      this.selectedItems = [];
      return;
    }

    const map = new Map(this.items.map((i) => [i.url, i]));
    this.selectedItems = previous.map((p) => map.get(p.url)).filter((x): x is Media => !!x);
  }

  private isFormValid(): boolean {
    if (this.configForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validierung',
        detail: 'Bitte einen Titel angeben.',
      });
      return false;
    }

    if (!this.items.length) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validierung',
        detail: 'Bitte mindestens eine Datei hinzufügen.',
      });
      return false;
    }

    return true;
  }

  private initializeFromFilter(): void {
    const cfg = this.tryParseFilter(this.dialogConfig.data?.filter);

    this.configForm.patchValue({
      title: this.toNullableString(cfg?.title),
    });

    this.items = Array.isArray(cfg?.items) ? cfg.items : [];
    this.selectedItems = [];
  }

  private tryParseFilter(filter: unknown): Partial<PosterWidgetConfig> | null {
    if (typeof filter !== 'string' || filter.trim().length === 0) return null;

    try {
      return JSON.parse(filter) as Partial<PosterWidgetConfig>;
    } catch {
      return null;
    }
  }

  private buildFilterString(): string {
    const { title } = this.configForm.getRawValue();

    const cfg: PosterWidgetConfig = {
      title: title,
      items: this.items,
    };

    return JSON.stringify(cfg satisfies PosterWidgetConfig);
  }

  private handleUploadSuccess(file: File, res: UploadResponse): void {
    const media: Media = {
      url: res.url,
      filename: res.filename,
      originalFilename: file.name,
      name: file.name,
      type: this.getMimeType(file),
    };

    this.items = [...this.items, media];
    this.reconcileSelection();

    this.setUploadInProgress(false);

    this.messageService.add({
      severity: 'success',
      summary: 'Datei hochgeladen',
      detail: `„${res.filename}“ wurde erfolgreich hochgeladen.`,
      life: 3000,
    });
  }

  private handleUploadError(): void {
    this.setUploadInProgress(false);

    this.messageService.add({
      severity: 'error',
      summary: 'Fehler beim Hochladen',
      detail: 'Die Datei konnte nicht hochgeladen werden.',
    });
  }

  private setUploadInProgress(value: boolean): void {
    this.uploadInProgress = value;
  }

  private getMimeType(file: File): string {
    const mime = (file.type || '').toLowerCase();
    return mime || FileUtils.guessMimeFromFilename(file.name);
  }

  private reconcileSelection(): void {
    if (!this.selectedItems.length) return;

    const urls = new Set(this.items.map((x) => x.url));
    this.selectedItems = this.selectedItems.filter((x) => urls.has(x.url));
  }

  private isAllowedFile(file: File): boolean {
    return FileUtils.isAllowedFile(
      file,
      PosterWidgetConfigurationComponent.ALLOWED_MIME_TYPES,
      PosterWidgetConfigurationComponent.ALLOWED_EXTENSIONS,
    );
  }

  private toNullableString(value: unknown): string | null {
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
  }
}
