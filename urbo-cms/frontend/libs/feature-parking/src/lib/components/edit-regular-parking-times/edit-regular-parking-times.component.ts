import { Component, inject, OnInit } from '@angular/core';
import { format, parse } from 'date-fns';
import {
  OpeningHoursMap,
  DateRange,
  DEFAULT_OPENING_HOURS,
  DayOfWeek,
  formatDay,
  TimeBoundary,
} from '@sw-code/urbo-cms-core';
import { ParkingAdapter } from '../../parking.adapter';
import { TimeBoundaryEditorComponent, UIModule } from '@sw-code/urbo-cms-ui';
import { take } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Parking } from '../../models/parking.model';

@Component({
  selector: 'urbo-cms-parking-edit-regular-times',
  imports: [UIModule, TimeBoundaryEditorComponent],
  templateUrl: './edit-regular-parking-times.component.html',
})
export class EditRegularParkingTimesComponent implements OnInit {
  errorMessage = '';
  parkingId = '';
  allDaysAllDay = false;
  openingHours: OpeningHoursMap = DEFAULT_OPENING_HOURS;

  days: DayOfWeek[] = [
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY,
    DayOfWeek.SUNDAY,
  ];

  editedOpeningHours: {
    [day in DayOfWeek]: TimeBoundary;
    // eslint-disable-next-line
  } = {} as any;

  protected readonly formatDay = formatDay;
  private readonly parkingAdapter = inject(ParkingAdapter);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  ngOnInit() {
    this.parkingId = this.activatedRoute.snapshot.params['id'] ?? this.parkingId;

    this.parkingAdapter
      .getParkingAreaById(this.parkingId)
      .pipe(take(1))
      .subscribe((parkingArea: Parking) => {
        this.openingHours = parkingArea.openingHours ?? DEFAULT_OPENING_HOURS;
        this.initializeEditedHours();
      });
  }

  private initializeEditedHours(): void {
    this.days.forEach((day) => {
      const hours: DateRange = this.openingHours[day] || { from: '', to: '' };
      const isClosed = !hours.from?.trim() && !hours.to?.trim();

      this.editedOpeningHours[day] = {
        closed: isClosed,
        from: isClosed ? null : parse(hours.from, 'HH:mm:ss', new Date()),
        to: isClosed ? null : parse(hours.to, 'HH:mm:ss', new Date()),
      };
    });

    this.allDaysAllDay = this.days.every(
      (day) =>
        this.editedOpeningHours[day].from?.getHours() === 0 &&
        this.editedOpeningHours[day].from?.getMinutes() === 0 &&
        this.editedOpeningHours[day].to?.getHours() === 23 &&
        this.editedOpeningHours[day].to?.getMinutes() === 59,
    );
  }

  handleAllDaysAllDayChange(): void {
    this.days.forEach((day) => {
      if (this.allDaysAllDay) {
        this.editedOpeningHours[day].closed = false;
        this.editedOpeningHours[day].from = parse('00:00:00', 'HH:mm:ss', new Date());
        this.editedOpeningHours[day].to = parse('23:59:00', 'HH:mm:ss', new Date());
      } else {
        this.editedOpeningHours[day].from = null;
        this.editedOpeningHours[day].to = null;
      }
    });
  }

  saveChanges(): void {
    this.errorMessage = '';

    for (const day of this.days) {
      const { closed, from, to } = this.editedOpeningHours[day];

      if (this.days.every((day) => this.editedOpeningHours[day].closed)) {
        this.errorMessage =
          'Die Öffnungszeiten dürfen nicht an allen Tagen auf "Geschlossen" stehen. Bitte lassen Sie mindestens einen Tag geöffnet.';
        return;
      }
      if (!closed) {
        if (!from || !to) {
          this.errorMessage = `Für ${formatDay(
            day,
          )} müssen sowohl Start- als auch Endzeit angegeben werden, wenn geöffnet.`;
          return;
        }
        if (to <= from) {
          this.errorMessage = `Die Endzeit für ${formatDay(
            day,
          )} muss später als die Startzeit sein.`;
          return;
        }
      }
    }

    // eslint-disable-next-line
    const updatedHours: OpeningHoursMap = {} as any;
    this.days.forEach((day) => {
      const { closed, from, to } = this.editedOpeningHours[day];
      updatedHours[day] = closed
        ? { from: '', to: '' }
        : {
            from: from ? format(from, 'HH:mm:ss') : '',
            to: to ? format(to, 'HH:mm:ss') : '',
          };
    });

    this.updateRegularParkingOpeningTimes(updatedHours);
  }

  private updateRegularParkingOpeningTimes(updatedHours: OpeningHoursMap) {
    this.parkingAdapter
      .updateRegularParkingOpeningTimes(this.parkingId, updatedHours)
      .pipe(take(1))
      .subscribe(async () => {
        await this.router.navigate(['/parking', this.parkingId]);
      });
  }

  get hasAllDayModels(): boolean {
    return this.days.every((d) => !!this.editedOpeningHours[d]);
  }
}
