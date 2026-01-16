import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Permission } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-ui-create-button',
  template: `
    <p-button
      icon="pi pi-plus"
      label="Erstellen"
      class="m-1"
      severity="success"
      *urboCmsUiHasPermission="permission"
      (click)="this.create.emit()"></p-button>
  `,
  standalone: false,
})
export class CreateButtonComponent {
  @Input() permission?: Permission;
  @Output() create = new EventEmitter<void>();
}
