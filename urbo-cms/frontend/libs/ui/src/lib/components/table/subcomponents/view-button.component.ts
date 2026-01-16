import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-view-button',
  template: `
    <p-button
      rounded="true"
      icon="pi pi-eye"
      class="m-1"
      severity="info"
      pTooltip="Ansehen"
      *urboCmsUiHasPermission="permission"
      (click)="this.view.emit(this.data)"></p-button>
  `,
  standalone: false,
})
export class ViewButtonComponent {
  // eslint-disable-next-line
  @Input() data: any;
  @Input() permission?: Permission;
  // eslint-disable-next-line
  @Output() view = new EventEmitter<any>();
}
