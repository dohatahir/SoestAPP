import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BrowserService, CalendarService, MapsNavigationService } from '@sw-code/urbo-core';
import {
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
  LocalizedFormatDatePipe,
  LocalizedTimeRangePipe,
  ViewTransitionDirective,
} from '@sw-code/urbo-ui';
import { FunfairEvent } from '../../../models/funfair-event.model';
import { FUNFAIR_CONFIG, FunfairConfig } from '../../../funfair-tokens';

@Component({
  selector: 'lib-funfair-event-details',
  templateUrl: './funfair-event-details-page.component.html',
  imports: [
    CondensedHeaderLayoutComponent,
    TranslocoDirective,
    ActionButtonBarComponent,
    AsyncPipe,
    LocalizedTimeRangePipe,
    LocalizedFormatDatePipe,
    ViewTransitionDirective,
  ],
})
export class FunfairEventDetailsPageComponent implements OnInit {
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly mapsNavigationService: MapsNavigationService = inject(MapsNavigationService);
  private readonly eventCalendarService: CalendarService = inject(CalendarService);
  private readonly translocoService: TranslocoService = inject(TranslocoService);
  private readonly browserService: BrowserService = inject(BrowserService);
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  event?: FunfairEvent;

  ngOnInit(): void {
    this.event = this.funfairConfig.events.find(
      (event) => event.id === this.route.snapshot.paramMap.get('id'),
    );
  }

  async navigateToLocation(): Promise<void> {
    if (!this.event?.latitude || !this.event?.longitude) {
      return;
    }

    await this.mapsNavigationService.navigateToLocation(this.event.latitude, this.event.longitude);
  }

  async addEventToCalendar(): Promise<void> {
    if (this.event && this.event.address && this.event.startDate && this.event.endDate) {
      await this.eventCalendarService.createEvent(
        this.event.id,
        this.translocoService.translate(`${this.event.key}.title`),
        this.event.address,
        this.translocoService.translate(`${this.event.key}.description`),
        this.event.startDate,
        this.event.endDate,
      );
    }
  }

  async openEventUrl() {
    if (this.event && this.event.link) {
      await this.browserService.openBrowser(this.event.link);
    }
  }
}
