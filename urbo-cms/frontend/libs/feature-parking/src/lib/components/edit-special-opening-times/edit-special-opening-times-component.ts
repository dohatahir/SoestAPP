import { Component, inject, OnInit } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { format, parse } from 'date-fns';
import { Permission, SpecialOpeningHoursMap, TimeBoundary } from '@sw-code/urbo-cms-core';
import { TimeBoundaryEditorComponent, UIModule } from '@sw-code/urbo-cms-ui';
import { ParkingAdapter } from '../../parking.adapter';
import { take } from 'rxjs';
import { Parking } from '../../models/parking.model';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'urbo-cms-parking-edit-special-times',
  standalone: true,
  imports: [UIModule, TimeBoundaryEditorComponent],
  providers: [ConfirmationService],
  templateUrl: './edit-special-opening-times.component.html',
  styleUrls: ['./edit-special-opening-times.component.scss'],
})
export class EditSpecialOpeningTimesComponent implements OnInit {
  displayDialog = false;
  errorMessage = '';
  specialOpeningHours: SpecialOpeningHoursMap = {};
  parkingId = '';

  activeAccordionValues: string[] = [];

  editableHours: TimeBoundary[] = [];

  protected readonly Permission = Permission;
  private readonly confirmationService = inject(ConfirmationService);
  private readonly parkingAdapter = inject(ParkingAdapter);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.parkingId = this.activatedRoute.snapshot.params['id'] ?? this.parkingId;

    this.getParkingArea();
  }

  getParkingArea() {
    this.parkingAdapter
      .getParkingAreaById(this.parkingId)
      .pipe(take(1))
      .subscribe({
        next: (parkingArea: Parking) => {
          this.specialOpeningHours = parkingArea.specialOpeningHours ?? {};
          this.initializeEditableHours();
        },
        error: (error) => {
          console.error('Error fetching parking area special opening times:', error);
          this.errorMessage = 'Fehler beim Laden der Sonderöffnungszeiten.';
        },
      });
  }

  initializeEditableHours(): void {
    this.editableHours = Object.entries(this.specialOpeningHours).map(
      ([dateKey, { from, to, descriptions }]) => {
        const descriptionDe = descriptions.find((d) => d.language === 'DE')?.value ?? '';
        const descriptionEn = descriptions.find((d) => d.language === 'EN')?.value ?? '';

        const isClosed = from === '00:00:00' && to === '00:00:00';
        const isAllDay = from === '00:00:00' && to === '23:59:00';

        let parsedFrom: Date | null = null;
        let parsedTo: Date | null = null;

        if (isAllDay) {
          parsedFrom = parse('00:00:00', 'HH:mm:ss', new Date());
          parsedTo = parse('23:59:00', 'HH:mm:ss', new Date());
        } else if (!isClosed) {
          parsedFrom = from ? parse(from, 'HH:mm:ss', new Date()) : null;
          parsedTo = to ? parse(to, 'HH:mm:ss', new Date()) : null;
        }

        return {
          dateKey,
          date: dateKey ? parse(dateKey, 'yyyy-MM-dd', new Date()) : null,
          from: parsedFrom,
          to: parsedTo,
          closed: isClosed,
          descriptionDe,
          descriptionEn,
        } as TimeBoundary & { dateKey?: string };
      },
    );

    this.activeAccordionValues = [];
  }

  getPanelKey(hour: TimeBoundary & { dateKey?: string }, index: number): string {
    return hour.dateKey?.length ? hour.dateKey : `idx-${index}`;
  }

  addNewOpeningHour(): void {
    const newHour: TimeBoundary & { dateKey?: string } = {
      dateKey: '',
      date: null,
      from: null,
      to: null,
      closed: false,
      descriptionDe: '',
      descriptionEn: '',
    };
    this.editableHours.push(newHour);

    const key = this.getPanelKey(newHour, this.editableHours.length - 1);
    this.activeAccordionValues = [...this.activeAccordionValues, key];
  }

  confirmRemoveOpeningHour(index: number): void {
    this.confirmationService.confirm({
      message: 'Möchtest du diesen Eintrag wirklich löschen?',
      header: 'Löschen bestätigen',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Ja, löschen',
      rejectLabel: 'Abbrechen',
      accept: () => {
        this.removeOpeningHour(index);
      },
    });
  }

  removeOpeningHour(index: number): void {
    const removedKey = this.getPanelKey(
      this.editableHours[index] as TimeBoundary & { dateKey?: string },
      index,
    );

    this.editableHours.splice(index, 1);
    this.activeAccordionValues = this.activeAccordionValues.filter((k) => k !== removedKey);
  }

  validateEntry(entry: TimeBoundary): string | null {
    if (!entry.date) return 'Bitte gib ein Datum an.';

    if (!entry.closed && !this.isAllDaySet(entry)) {
      if (!entry.from || !entry.to) return 'Bitte gib sowohl Start- als auch Endzeit an.';
      if (entry.to <= entry.from) return 'Die Endzeit muss später als die Startzeit sein.';
    }

    if (!entry.descriptionDe?.trim()) return 'Bitte gib eine Beschreibung auf Deutsch an.';
    if (!entry.descriptionEn?.trim()) return 'Bitte gib eine Beschreibung auf Englisch an.';

    return null;
  }

  saveChanges(): void {
    this.errorMessage = '';
    const updatedHours: SpecialOpeningHoursMap = {};

    for (const entry of this.editableHours) {
      if (entry.closed) {
        entry.from = parse('00:00:00', 'HH:mm:ss', new Date());
        entry.to = parse('00:00:00', 'HH:mm:ss', new Date());
      }

      if (this.isAllDaySet(entry)) {
        entry.from = parse('00:00:00', 'HH:mm:ss', new Date());
        entry.to = parse('23:59:00', 'HH:mm:ss', new Date());
      }

      const validationError = this.validateEntry(entry);
      if (validationError) {
        this.errorMessage = validationError;
        return;
      }

      const dateKey = format(entry.date as Date, 'yyyy-MM-dd');

      updatedHours[dateKey] = {
        from: format(entry.from as Date, 'HH:mm:ss'),
        to: format(entry.to as Date, 'HH:mm:ss'),
        descriptions: [
          { value: entry.descriptionDe ?? '', language: 'DE' },
          { value: entry.descriptionEn ?? '', language: 'EN' },
        ],
      };
    }

    this.updateSpecialParkingOpeningTimes(updatedHours);
  }

  private updateSpecialParkingOpeningTimes(updatedHours: SpecialOpeningHoursMap) {
    this.parkingAdapter
      .updateSpecialParkingOpeningTimes(this.parkingId, updatedHours)
      .pipe(take(1))
      .subscribe(async () => {
        await this.router.navigate(['/parking', this.parkingId]);
      });
  }

  isStartTimeSet(entry: TimeBoundary): boolean {
    return entry.from ? format(entry.from, 'HH:mm:ss') === '00:00:00' : false;
  }

  isEndTimeSet(entry: TimeBoundary): boolean {
    return entry.to ? format(entry.to, 'HH:mm:ss') === '23:59:00' : false;
  }

  isAllDaySet(entry: TimeBoundary): boolean {
    return this.isStartTimeSet(entry) && this.isEndTimeSet(entry);
  }

  onTimeBoundaryChange(hour: TimeBoundary, updated: Partial<TimeBoundary>): void {
    Object.assign(hour, updated);
  }
}
