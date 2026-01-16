import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Address, Event } from '../../../models/event.model';
import { EventAdapter } from '../../../event.adapter';

@Component({
  selector: 'urbo-cms-events-event-details',
  styleUrl: 'event-details.component.scss',
  templateUrl: './event-details.component.html',
  standalone: false,
})
export class EventDetailsComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly eventService = inject(EventAdapter);
  private readonly destroyRef = inject(DestroyRef);

  event?: Event;
  altDescription = '';

  ngOnInit() {
    this.loadEvent();
  }

  loadEvent() {
    const id = this.activatedRoute.snapshot.params['id'];
    if (!id) {
      return;
    }
    this.eventService
      .getEvent(id)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((event: Event) => {
        this.event = event;
        this.altDescription = this.event.image?.description ?? '';
      });
  }

  generateGoogleMapsUrl(address: Address) {
    return `https://maps.google.de/maps?q=${address.coordinates?.lat},${address.coordinates?.long}(${address.locationName})`;
  }
}
