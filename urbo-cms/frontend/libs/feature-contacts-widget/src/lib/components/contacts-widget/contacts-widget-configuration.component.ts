import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { take } from 'rxjs';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MessageService } from 'primeng/api';
import { Contact, SteleAdapter } from '@sw-code/urbo-cms-feature-stele';
import { ContactsWidgetConfig } from '../../models/contacts-widget-config.model';

@Component({
  selector: 'urbo-cms-contacts-widget-configuration',
  templateUrl: './contacts-widget-configuration.component.html',
  imports: [UIModule, ReactiveFormsModule],
})
export class ContactsWidgetConfigurationComponent implements OnInit {
  configForm: FormGroup;

  loadingContacts = false;

  availableContacts: Contact[] = [];
  selectedContacts: Contact[] = [];

  private readonly formBuilder = inject(FormBuilder);
  private readonly dynamicDialogRef = inject(DynamicDialogRef);
  private readonly dynamicDialogConfig = inject(DynamicDialogConfig);
  private readonly messageService = inject(MessageService);
  private readonly steleAdapter = inject(SteleAdapter);

  constructor() {
    this.configForm = this.formBuilder.group({
      contactIds: this.formBuilder.control<string[]>([], {
        validators: [Validators.required, Validators.minLength(1)],
        nonNullable: true,
      }),
    });
  }

  ngOnInit(): void {
    this.initializeFromFilterAndLoadContacts();
  }

  private initializeFromFilterAndLoadContacts(): void {
    const filterStringFromDialog = this.dynamicDialogConfig.data?.filter as string | undefined;
    const parsedFilterConfig = this.safeParseFilter(filterStringFromDialog);

    const preselectedContactIds = Array.isArray(parsedFilterConfig?.contactIds)
      ? parsedFilterConfig.contactIds
      : [];

    this.loadingContacts = true;

    this.steleAdapter
      .getAllContacts()
      .pipe(take(1))
      .subscribe({
        next: (contacts) => {
          const allContactsSortedByName = [...contacts].sort((firstContact, secondContact) =>
            firstContact.name.localeCompare(secondContact.name, 'de', { sensitivity: 'base' }),
          );

          const contactsById = new Map(
            allContactsSortedByName.map((contact) => [contact.id, contact]),
          );

          const preselectedContacts: Contact[] = [];
          for (const contactId of preselectedContactIds) {
            const preselectedContact = contactsById.get(contactId);
            if (preselectedContact) {
              preselectedContacts.push(preselectedContact);
            }
          }

          const selectedContactIdSet = new Set(
            preselectedContacts.map((selectedContact) => selectedContact.id),
          );

          const availableContactsNotSelected = allContactsSortedByName.filter(
            (contact) => !selectedContactIdSet.has(contact.id),
          );

          this.selectedContacts = preselectedContacts;
          this.availableContacts = availableContactsNotSelected;

          this.syncSelectedContactIdsToForm();

          this.loadingContacts = false;
        },
        error: () => {
          this.loadingContacts = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Fehler',
            detail: 'Kontakte konnten nicht geladen werden.',
          });
        },
      });
  }

  private safeParseFilter(filter?: string): Partial<ContactsWidgetConfig> | null {
    if (!filter) return null;
    try {
      return JSON.parse(filter) as Partial<ContactsWidgetConfig>;
    } catch {
      return null;
    }
  }

  addContact(contactToAdd: Contact): void {
    if (!contactToAdd.id) return;

    this.availableContacts = this.availableContacts.filter(
      (availableContact) => availableContact.id !== contactToAdd.id,
    );

    this.selectedContacts = [...this.selectedContacts, contactToAdd];

    this.syncSelectedContactIdsToForm();
    this.configForm.get('contactIds')?.markAsDirty();
  }

  removeContact(contactToRemove: Contact): void {
    if (!contactToRemove.id) return;

    this.selectedContacts = this.selectedContacts.filter(
      (selectedContact) => selectedContact.id !== contactToRemove.id,
    );

    this.availableContacts = [...this.availableContacts, contactToRemove].sort(
      (firstContact, secondContact) =>
        firstContact.name.localeCompare(secondContact.name, 'de', { sensitivity: 'base' }),
    );

    this.syncSelectedContactIdsToForm();
    this.configForm.get('contactIds')?.markAsDirty();
  }

  private syncSelectedContactIdsToForm(): void {
    const selectedContactIds = this.selectedContacts.map((selectedContact) => selectedContact.id);
    this.configForm.patchValue({ contactIds: selectedContactIds }, { emitEvent: false });
  }

  confirmConfiguration(): void {
    this.syncSelectedContactIdsToForm();

    if (this.configForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validierung',
        detail: 'Bitte mindestens einen Kontakt auswählen.',
      });
      return;
    }

    const { contactIds } = this.configForm.getRawValue();

    const filterStringToPersist = JSON.stringify({
      contactIds,
    } satisfies ContactsWidgetConfig);

    this.messageService.add({
      severity: 'success',
      summary: 'Konfiguration gespeichert',
      detail: 'Die Kontakt-Auswahl wurde gespeichert.',
      life: 3000,
    });

    this.dynamicDialogRef.close(filterStringToPersist);
  }
}
