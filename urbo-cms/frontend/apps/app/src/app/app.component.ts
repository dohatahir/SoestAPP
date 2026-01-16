import { Component, inject, OnInit } from '@angular/core';
import { PrimeNG } from 'primeng/config';
import { KeycloakInitializationService } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-app-root',
  templateUrl: 'app.component.html',
  standalone: false,
})
export class AppComponent implements OnInit {
  private readonly primengConfig = inject(PrimeNG);
  private readonly keycloakInitizializationService = inject(KeycloakInitializationService);

  constructor() {
    this.initializeKeycloak();
  }

  ngOnInit() {
    this.primengConfig.setTranslation({
      accept: 'Akzeptieren',
      reject: 'Ablehnen',
      choose: 'Wählen',
      clear: 'Löschen',
      today: 'Heute',
      weekHeader: 'Wo',
      firstDayOfWeek: 1,
      dayNames: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
      dayNamesShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
      dayNamesMin: ['S', 'M', 'D', 'M', 'D', 'F', 'S'],
      monthNames: [
        'Januar',
        'Februar',
        'März',
        'April',
        'Mai',
        'Juni',
        'Juli',
        'August',
        'September',
        'Oktober',
        'November',
        'Dezember',
      ],
      monthNamesShort: [
        'Jan',
        'Feb',
        'Mär',
        'Apr',
        'Mai',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Okt',
        'Nov',
        'Dez',
      ],
      dateFormat: 'dd.mm.yy',
    });
  }

  private initializeKeycloak(): void {
    this.keycloakInitizializationService.initialize();
  }
}
