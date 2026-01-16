import { Component, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { SteleConfiguration } from '../../../../../models/stele.model';

@Component({
  selector: 'lib-stele-ticker-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxModule, InputTextModule],
  templateUrl: './stele-ticker-tab.component.html',
})
export class SteleTickerTabComponent {
  @Input() config!: SteleConfiguration;
  @Input() submitted = false;

  @ViewChild('tickerFilterInput') tickerFilterInput?: NgModel;

  hasErrors(): boolean {
    const control = this.tickerFilterInput;
    if (!control) return false;
    return !!(control.invalid && (control.dirty || control.touched || this.submitted));
  }
}
