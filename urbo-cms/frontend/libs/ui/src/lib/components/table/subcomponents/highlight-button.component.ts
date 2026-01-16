import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-highlight-button',
  template: `
    <p-button
      [icon]="icon"
      severity="info"
      class="m-1"
      pTooltip="Markieren"
      *urboCmsUiHasPermission="permission"
      (click)="emitHighlight()"></p-button>
  `,
  standalone: false,
})
export class HighlightButtonComponent implements OnInit, OnChanges {
  // eslint-disable-next-line
  @Input() data: any;
  @Input() permission?: Permission;
  // eslint-disable-next-line
  @Output() highlight = new EventEmitter<any>();
  icon = '';

  ngOnInit() {
    this.setHighlightIcon();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data']) {
      this.setHighlightIcon();
    }
  }

  setHighlightIcon() {
    if (this.data.highlight) {
      this.icon = 'pi pi-star-fill';
    } else {
      this.icon = 'pi pi-star';
    }
  }

  emitHighlight() {
    const newHighlightState = !this.data.highlight;

    const updatedData = {
      ...this.data,
      highlight: newHighlightState,
    };

    this.highlight.emit(updatedData);

    this.data.highlight = newHighlightState;
    this.setHighlightIcon();
  }
}
