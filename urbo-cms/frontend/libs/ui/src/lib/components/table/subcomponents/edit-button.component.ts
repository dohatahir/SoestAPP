import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-edit-button',
  template: `
    <p-button
      rounded="true"
      icon="pi pi-pencil"
      class="m-1"
      pTooltip="Bearbeiten"
      severity="warn"
      *urboCmsUiHasPermission="permission"
      (click)="this.edit.emit(this.data)"></p-button>
  `,
  standalone: false,
})
export class EditButtonComponent {
  // eslint-disable-next-line
  @Input() data: any;
  @Input() permission?: Permission;
  // eslint-disable-next-line
  @Output() edit = new EventEmitter<any>();
}
