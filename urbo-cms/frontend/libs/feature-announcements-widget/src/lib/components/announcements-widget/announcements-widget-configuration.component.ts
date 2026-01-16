import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import {
  FileUtils,
  JsonUtils,
  Media,
  MediaListPickerComponent,
  MediaUtils,
  SteleAdapter,
  SteleConfiguration,
} from '@sw-code/urbo-cms-feature-stele';
import { OrderListModule } from 'primeng/orderlist';
import { Subject, take, takeUntil } from 'rxjs';
import { AnnouncementsWidgetConfig } from '../../models/announcements-widget-config.model';
import { UploadResponse } from '../../models/announcement.types';

type AnnouncementFormValue = {
  title: string;
  text: string;
  createdAt: string;
  visibleUntil: string | null;
};

@Component({
  selector: 'urbo-cms-mitteilungen-widget-configuration',
  standalone: true,
  imports: [UIModule, ReactiveFormsModule, MediaListPickerComponent, OrderListModule],
  templateUrl: './announcements-widget-configuration.component.html',
})
export class AnnouncementsWidgetConfigurationComponent implements OnInit, OnDestroy {
  readonly accept = 'image/*,application/pdf,video/mp4';
  readonly maxFileSize = 50_000_000;

  readonly configForm: FormGroup;

  get announcementsArray(): FormArray<FormGroup> {
    return this.configForm.get('announcements') as FormArray<FormGroup>;
  }

  itemsByIndex: Media[][] = [];
  selectedItemsByIndex: Media[][] = [];
  editingUrlByIndex: (string | null)[] = [];
  editValueByIndex: string[] = [];
  uploadInProgressByIndex: boolean[] = [];

  loadingPosterMedia = false;
  posterMediaItems: Media[] = [];

  private readonly formBuilder = inject(FormBuilder);
  private readonly dialogRef = inject(DynamicDialogRef);
  private readonly dialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly steleAdapter = inject(SteleAdapter);

  private readonly destroy$ = new Subject<void>();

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
    this.configForm = this.formBuilder.group({
      announcements: this.formBuilder.array([]),
    });
  }

  ngOnInit(): void {
    this.initializeFromFilter();
    this.loadPosterMediaFromCurrentSteleConfiguration();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addAnnouncement(initial?: Partial<AnnouncementFormValue>, initialItems: Media[] = []): void {
    const g = this.formBuilder.group({
      title: this.formBuilder.control(initial?.title ?? '', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      text: this.formBuilder.control(initial?.text ?? '', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      createdAt: this.formBuilder.control(initial?.createdAt ?? this.todayIsoDate(), {
        nonNullable: true,
        validators: [Validators.required],
      }),
      visibleUntil: this.formBuilder.control<string | null>(initial?.visibleUntil ?? null),
    });

    const idx = this.announcementsArray.length;
    this.announcementsArray.push(g);

    this.itemsByIndex[idx] = initialItems;
    this.selectedItemsByIndex[idx] = [];
    this.editingUrlByIndex[idx] = null;
    this.editValueByIndex[idx] = '';
    this.uploadInProgressByIndex[idx] = false;
  }

  removeAnnouncement(index: number): void {
    if (index < 0 || index >= this.announcementsArray.length) return;
    this.announcementsArray.removeAt(index);
    this.itemsByIndex.splice(index, 1);
    this.selectedItemsByIndex.splice(index, 1);
    this.editingUrlByIndex.splice(index, 1);
    this.editValueByIndex.splice(index, 1);
    this.uploadInProgressByIndex.splice(index, 1);
  }

  isEditing(index: number): boolean {
    return this.editingUrlByIndex[index] !== null;
  }

  availablePosterMedia(index: number): Media[] {
    const existing = new Set(this.itemsByIndex[index].map((x) => x.url));
    return this.posterMediaItems.filter((x) => !existing.has(x.url));
  }

  onAdd(index: number, file: File): void {
    const isAllowed = FileUtils.isAllowedFile(
      file,
      AnnouncementsWidgetConfigurationComponent.ALLOWED_MIME_TYPES,
      AnnouncementsWidgetConfigurationComponent.ALLOWED_EXTENSIONS,
    );

    if (!isAllowed) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Dateityp nicht erlaubt',
        detail: 'Erlaubt: PDF, JPG/JPEG, PNG, GIF, MP4.',
      });
      return;
    }

    this.uploadInProgressByIndex[index] = true;

    this.steleAdapter
      .uploadFile(file)
      .pipe(take(1))
      .subscribe({
        next: (response: UploadResponse) => this.handleUploadSuccess(index, file, response),
        error: () => this.handleUploadError(index),
      });
  }

  onRemove(index: number, itemIndex: number): void {
    const removedItem = this.itemsByIndex[index][itemIndex];
    if (!removedItem) return;

    this.itemsByIndex[index] = this.itemsByIndex[index].filter((_, i) => i !== itemIndex);
    this.reconcileSelection(index);

    this.messageService.add({
      severity: 'info',
      summary: 'Entfernt',
      detail: `„${removedItem.filename}“ wurde entfernt.`,
      life: 2000,
    });
  }

  startEdit(index: number, item: Media): void {
    this.editingUrlByIndex[index] = item.url;
    this.editValueByIndex[index] = MediaUtils.displayName(item);
  }

  onEditInput(index: number, event: Event): void {
    const target = event.target;
    this.editValueByIndex[index] = target instanceof HTMLInputElement ? target.value : '';
  }

  commitEdit(index: number): void {
    const editingUrl = this.editingUrlByIndex[index];
    if (!editingUrl) return;

    const newName = this.editValueByIndex[index].trim();

    this.itemsByIndex[index] = MediaUtils.renameByUrl(
      this.itemsByIndex[index],
      editingUrl,
      newName,
    );
    this.selectedItemsByIndex[index] = MediaUtils.renameByUrl(
      this.selectedItemsByIndex[index],
      editingUrl,
      newName,
    );

    this.cancelEdit(index);
  }

  cancelEdit(index: number): void {
    this.editingUrlByIndex[index] = null;
    this.editValueByIndex[index] = '';
  }

  onItemsReordered(index: number, reorderedItems: Media[]): void {
    this.itemsByIndex[index] = reorderedItems;
    this.reconcileSelection(index);
  }

  addPosterMedia(index: number, media: Media): void {
    this.itemsByIndex[index] = MediaUtils.mergeUniqueByUrl(this.itemsByIndex[index], [media]);
  }

  addAllPosterMedia(index: number): void {
    this.itemsByIndex[index] = MediaUtils.mergeUniqueByUrl(
      this.itemsByIndex[index],
      this.availablePosterMedia(index),
    );
  }

  confirmConfiguration(): void {
    if (this.configForm.invalid) return;
    if (!this.allAnnouncementsValid()) return;

    const filterString = this.buildFilterString();

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Mitteilungen wurden gespeichert.',
      life: 3000,
    });

    this.dialogRef.close(filterString);
  }

  private allAnnouncementsValid(): boolean {
    for (let i = 0; i < this.announcementsArray.length; i++) {
      if (!this.isAnnouncementValid(i)) return false;
    }
    return true;
  }

  private buildFilterString(): string {
    const announcements = this.announcementsArray.controls.map((ctrl, i) =>
      this.mapAnnouncement(ctrl, i),
    );
    return JSON.stringify({ announcements } satisfies AnnouncementsWidgetConfig);
  }

  private mapAnnouncement(ctrl: FormGroup, index: number) {
    const v = ctrl.getRawValue() as AnnouncementFormValue;
    return {
      title: v.title.trim(),
      text: v.text.trim(),
      createdAt: v.createdAt,
      visibleUntil: v.visibleUntil || null,
      items: this.itemsByIndex[index],
    };
  }

  private initializeFromFilter(): void {
    const announcements = this.readAnnouncementsFromFilter();
    if (!announcements.length) {
      this.addAnnouncement();
      return;
    }

    for (const a of announcements) {
      this.addAnnouncement(a.form, a.items);
    }
  }

  private readAnnouncementsFromFilter(): Array<{
    form: Partial<AnnouncementFormValue>;
    items: Media[];
  }> {
    const parsed = JsonUtils.tryParseRecord(this.readDialogFilter());
    const list = parsed ? JsonUtils.getUnknown(parsed, 'announcements') : null;
    if (!Array.isArray(list) || list.length === 0) return [];

    const today = this.todayIsoDate();

    return list
      .map((x) => this.toAnnouncementSeed(x, today))
      .filter((x): x is { form: Partial<AnnouncementFormValue>; items: Media[] } => x !== null);
  }

  private toAnnouncementSeed(
    raw: unknown,
    today: string,
  ): { form: Partial<AnnouncementFormValue>; items: Media[] } | null {
    if (!JsonUtils.isRecord(raw)) return null;

    const title = JsonUtils.getString(raw, 'title') ?? '';
    const text = JsonUtils.getString(raw, 'text') ?? '';
    const createdAt = JsonUtils.getString(raw, 'createdAt') ?? today;
    const visibleUntil = JsonUtils.getString(raw, 'visibleUntil');
    const items = MediaUtils.parseFromUnknown(JsonUtils.getUnknown(raw, 'items'));

    return {
      form: { title, text, createdAt, visibleUntil: visibleUntil },
      items,
    };
  }

  private readDialogFilter(): string | undefined {
    const dataUnknown: unknown = this.dialogConfig.data;
    if (!JsonUtils.isRecord(dataUnknown)) return undefined;

    const directFilter = JsonUtils.getString(dataUnknown, 'filter');
    if (directFilter) return directFilter;

    const nestedData = JsonUtils.getUnknown(dataUnknown, 'data');
    if (!JsonUtils.isRecord(nestedData)) return undefined;

    const nestedFilter = JsonUtils.getString(nestedData, 'filter');
    return nestedFilter ?? undefined;
  }

  private readSteleConfigurationIdFromDialog(): string | null {
    const dataUnknown: unknown = this.dialogConfig.data;
    if (!JsonUtils.isRecord(dataUnknown)) return null;

    const direct = JsonUtils.getTrimmedString(dataUnknown, 'steleConfigurationId');
    if (direct) return direct;

    const nestedData = JsonUtils.getUnknown(dataUnknown, 'data');
    if (!JsonUtils.isRecord(nestedData)) return null;

    return JsonUtils.getTrimmedString(nestedData, 'steleConfigurationId');
  }

  private loadPosterMediaFromCurrentSteleConfiguration(): void {
    const steleConfigurationId = this.readSteleConfigurationIdFromDialog();

    if (!steleConfigurationId) {
      this.posterMediaItems = [];
      return;
    }

    this.loadingPosterMedia = true;

    this.steleAdapter
      .getSteleConfiguration(steleConfigurationId)
      .pipe(takeUntil(this.destroy$), take(1))
      .subscribe({
        next: (config: SteleConfiguration) => {
          this.posterMediaItems = this.extractAllPosterMediaFromConfig(config);
          this.loadingPosterMedia = false;
        },
        error: () => {
          this.loadingPosterMedia = false;
          this.posterMediaItems = [];
          this.messageService.add({
            severity: 'warn',
            summary: 'Aushänge-Medien',
            detail: 'Aushänge-Medien konnten nicht geladen werden.',
          });
        },
      });
  }

  private extractAllPosterMediaFromConfig(config: SteleConfiguration): Media[] {
    const all: Media[] = [];

    for (const widget of config.widgets) {
      if (widget.type !== 'Poster') continue;
      if (!widget.filter) continue;

      const parsed = JsonUtils.tryParseRecord(widget.filter);
      if (!parsed) continue;

      const items = MediaUtils.parseFromUnknown(JsonUtils.getUnknown(parsed, 'items'));
      all.push(...items);
    }

    return MediaUtils.mergeUniqueByUrl([], all);
  }

  private isAnnouncementValid(index: number): boolean {
    const ctrl = this.announcementsArray.at(index);
    const createdAt = ctrl.get('createdAt')?.value as string;
    const visibleUntil = ctrl.get('visibleUntil')?.value as string | null;

    if (!createdAt) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validierung',
        detail: `Bitte Erstellungsdatum in Mitteilung #${index + 1} angeben.`,
      });
      return false;
    }

    if (visibleUntil && this.toTime(visibleUntil) < this.toTime(createdAt)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validierung',
        detail: `„Anzeigen bis“ darf nicht vor dem Erstellungsdatum liegen (Mitteilung #${index + 1}).`,
      });
      return false;
    }

    return true;
  }

  private handleUploadSuccess(index: number, file: File, response: UploadResponse): void {
    const media: Media = {
      url: response.url,
      filename: response.filename,
      name: file.name,
      originalFilename: file.name,
      type: file.type || FileUtils.guessMimeFromFilename(file.name),
    };

    this.itemsByIndex[index] = [...this.itemsByIndex[index], media];
    this.uploadInProgressByIndex[index] = false;
  }

  private handleUploadError(index: number): void {
    this.uploadInProgressByIndex[index] = false;
    this.messageService.add({
      severity: 'error',
      summary: 'Upload fehlgeschlagen',
      detail: 'Die Datei konnte nicht hochgeladen werden.',
    });
  }

  private reconcileSelection(index: number): void {
    const urls = new Set(this.itemsByIndex[index].map((item) => item.url));
    this.selectedItemsByIndex[index] = this.selectedItemsByIndex[index].filter((item) =>
      urls.has(item.url),
    );
  }

  private todayIsoDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private toTime(isoDate: string): number {
    return new Date(isoDate).getTime();
  }
}
