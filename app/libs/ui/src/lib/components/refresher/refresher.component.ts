import { Component, EventEmitter, Output } from '@angular/core';
import { IonRefresher, IonRefresherContent } from '@ionic/angular/standalone';
import { RefresherCustomEvent } from '@ionic/angular';

@Component({
  selector: 'lib-refresher',
  templateUrl: './refresher.component.html',
  styleUrls: ['./refresher.component.scss'],
  imports: [IonRefresher, IonRefresherContent],
})
export class RefresherComponent {
  @Output() ionRefresh = new EventEmitter();

  onRefresh(event: RefresherCustomEvent) {
    this.ionRefresh.emit(event);
  }
}
