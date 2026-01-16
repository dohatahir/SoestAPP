import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-delete-button',
  template: `
    <p-button
      icon="pi pi-trash"
      severity="danger"
      class="m-1"
      pTooltip="Löschen"
      *urboCmsUiHasPermission="permission"
      (click)="this.delete.emit(this.data)"></p-button>
  `,
  standalone: false,
})
export class DeleteButtonComponent {
  // eslint-disable-next-line
  @Input() data: any;
  @Input() permission?: Permission;
  // eslint-disable-next-line
  @Output() delete = new EventEmitter<any>();
}
