import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TextareaModule } from 'primeng/textarea';
import { UIModule, TableColumn } from '@sw-code/urbo-cms-ui';
import { SteleAdapter } from '../../stele.adapter';
import { Contact } from '../../models/contact.model';

type ContactFormValue = {
  name: string;
  shortDescription: string;
  number: string | null;
  mobileNumber: string | null;
  email: string | null;
  office: string | null;
  officeTimes: string | null;
  description: string | null;
};

@Component({
  selector: 'lib-urbo-stele-contacts-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    ToastModule,
    ConfirmDialogModule,
    UIModule,
  ],
  providers: [MessageService, ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  private readonly adapter = inject(SteleAdapter);
  private readonly formBuilder = inject(FormBuilder);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  readonly loading = signal(false);
  readonly contacts = signal<Contact[]>([]);
  readonly search = signal('');
  readonly dialogOpen = signal(false);
  readonly editingId = signal<string | null>(null);

  readonly columns: Array<TableColumn<Contact>> = [
    { field: 'name', header: 'Name', sortable: true, type: 'text' },
    { field: 'shortDescription', header: 'Bezeichnung', sortable: false, type: 'text' },
    { field: 'number', header: 'Telefon', sortable: false, type: 'text' },
    { field: 'mobileNumber', header: 'Mobil', sortable: false, type: 'text' },
    { field: 'email', header: 'E-Mail', sortable: false, type: 'text' },
    { field: 'office', header: 'Büro', sortable: false, type: 'text' },
  ];

  readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const items = this.contacts();
    if (!query) return items;

    return items.filter((contact) => {
      const searchableText = [
        contact.name,
        contact.shortDescription,
        contact.number ?? '',
        contact.mobileNumber ?? '',
        contact.email ?? '',
        contact.office ?? '',
        contact.officeTimes ?? '',
        contact.description ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  });

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    shortDescription: ['', [Validators.required, Validators.maxLength(200)]],
    number: this.formBuilder.control<string | null>(null, [Validators.maxLength(50)]),
    mobileNumber: this.formBuilder.control<string | null>(null, [Validators.maxLength(50)]),
    email: this.formBuilder.control<string | null>(null, [
      Validators.maxLength(255),
      Validators.email,
    ]),
    office: this.formBuilder.control<string | null>(null, [Validators.maxLength(120)]),
    officeTimes: this.formBuilder.control<string | null>(null, [Validators.maxLength(500)]),
    description: this.formBuilder.control<string | null>(null, [Validators.maxLength(1000)]),
  });

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.adapter.getAllContacts().subscribe({
      next: (items) => this.contacts.set(items),
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Fehler',
          detail: 'Kontakte konnten nicht geladen werden.',
        }),
      complete: () => this.loading.set(false),
    });
  }

  openCreate() {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      shortDescription: '',
      number: null,
      mobileNumber: null,
      email: null,
      office: null,
      officeTimes: null,
      description: null,
    });
    this.dialogOpen.set(true);
  }

  openEdit(contact: Contact) {
    this.editingId.set(contact.id);
    this.form.reset({
      name: contact.name,
      shortDescription: contact.shortDescription,
      number: contact.number,
      mobileNumber: contact.mobileNumber,
      email: contact.email,
      office: contact.office,
      officeTimes: contact.officeTimes,
      description: contact.description,
    });
    this.dialogOpen.set(true);
  }

  closeDialog() {
    this.dialogOpen.set(false);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const normalizedFormValue = this.normalizeContactFormValue(this.form.getRawValue());
    const contactId = this.editingId();

    this.loading.set(true);

    const contactPayload: Contact = {
      id: contactId ?? '',
      ...normalizedFormValue,
    };

    const request$ = contactId
      ? this.adapter.updateContact(contactId, contactPayload)
      : this.adapter.createContact(contactPayload);

    request$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Gespeichert',
          detail: contactId ? 'Kontakt wurde aktualisiert.' : 'Kontakt wurde erstellt.',
        });
        this.closeDialog();
        this.load();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Fehler',
          detail: 'Speichern fehlgeschlagen.',
        });
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  confirmDelete(contact: Contact) {
    this.confirmationService.confirm({
      header: 'Kontakt löschen',
      message: `Möchtest du "${contact.name}" wirklich löschen?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Löschen',
      rejectLabel: 'Abbrechen',
      accept: () => this.delete(contact.id),
    });
  }

  private delete(contactId: string) {
    this.loading.set(true);
    this.adapter.deleteContact(contactId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Gelöscht',
          detail: 'Kontakt wurde gelöscht.',
        });
        this.load();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Fehler',
          detail: 'Löschen fehlgeschlagen.',
        });
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  private normalizeContactFormValue(formValue: ContactFormValue): ContactFormValue {
    return {
      name: formValue.name.trim(),
      number: this.trimStringOrNull(formValue.number),
      mobileNumber: this.trimStringOrNull(formValue.mobileNumber),
      email: this.trimStringOrNull(formValue.email),
      office: this.trimStringOrNull(formValue.office),
      officeTimes: this.trimStringOrNull(formValue.officeTimes),
      description: this.trimStringOrNull(formValue.description),
      shortDescription: formValue.shortDescription.trim(),
    };
  }

  private trimStringOrNull(value: string | null | undefined): string | null {
    const trimmedValue = value?.trim() ?? '';
    return trimmedValue.length ? trimmedValue : null;
  }
}
