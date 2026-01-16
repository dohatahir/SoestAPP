import { Component, Input, ViewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DisplayOrientation, SteleConfiguration } from '../../../../../models/stele.model';
import { NgClass } from '@angular/common';
import { SelectButton } from 'primeng/selectbutton';

@Component({
  selector: 'lib-stele-general-tab',
  standalone: true,
  imports: [FormsModule, InputTextModule, NgClass, SelectButton],
  templateUrl: './stele-general-tab.component.html',
})
export class SteleGeneralTabComponent {
  @Input({ required: true }) config!: SteleConfiguration;
  @Input() submitted = false;

  @ViewChild('nameInput') nameInput?: NgModel;

  readonly orientationOptions: { label: string; value: DisplayOrientation }[] = [
    { label: 'Hochformat', value: 'PORTRAIT' },
    { label: 'Querformat', value: 'LANDSCAPE' },
  ];

  hasErrors(): boolean {
    const c = this.nameInput;
    if (!c) return false;
    return !!(c.invalid && (c.dirty || c.touched || this.submitted));
  }
}
