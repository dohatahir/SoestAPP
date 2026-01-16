import { Component, Input, Output, EventEmitter } from '@angular/core';
import { format, parse } from 'date-fns';
import { UIModule } from '../../ui.module';
import { TimeBoundary } from '@sw-code/urbo-cms-core';
import { SelectButtonChangeEvent } from 'primeng/selectbutton';
import { DatePicker } from 'primeng/datepicker';

@Component({
  selector: 'urbo-cms-ui-time-boundary-editor',
  templateUrl: './time-boundary-editor.component.html',
  styleUrls: ['./time-boundary-editor.component.scss'],
  imports: [UIModule, DatePicker],
})
export class TimeBoundaryEditorComponent {
  @Input() model!: TimeBoundary;

  @Input() withDescription = false;

  @Input() withStatus = true;

  @Input() withDate = false;

  // eslint-disable-next-line
  @Output() modelChange = new EventEmitter<any>();

  statusOptions = [
    { label: 'Geschlossen', value: true },
    { label: 'Geöffnet', value: false },
  ];

  today = new Date();

  isStartTimeSet(): boolean {
    return this.model.from ? format(this.model.from, 'HH:mm:ss') === '00:00:00' : false;
  }

  isEndTimeSet(): boolean {
    return this.model.to ? format(this.model.to, 'HH:mm:ss') === '23:59:00' : false;
  }

  getStatus(): boolean {
    return (this.isStartTimeSet() && this.isEndTimeSet()) || this.isClosed();
  }

  isClosed(): boolean {
    return this.model.closed;
  }

  onAllDayChange(event: Event): void {
    const checked = (<HTMLInputElement>event.target).checked;
    if (checked) {
      this.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      this.model.to = parse('23:59:00', 'HH:mm:ss', new Date());
    } else {
      this.model.from = null;
      this.model.to = null;
    }
    this.emitChange();
  }

  setBoundaryTime(boundary: 'start' | 'end', event: Event): void {
    if ((<HTMLInputElement>event.target).checked) {
      if (boundary === 'start') {
        this.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      } else {
        this.model.to = parse('23:59:00', 'HH:mm:ss', new Date());
      }
    } else if (boundary === 'start') {
      this.model.from = null;
    } else {
      this.model.to = null;
    }
    this.emitChange();
  }

  onStatusChange(event: SelectButtonChangeEvent): void {
    this.model.closed = event.value;
    if (this.model.closed) {
      this.model.from = null;
      this.model.to = null;
    }

    this.emitChange();
  }

  onDateChange(): void {
    this.emitChange();
  }

  private emitChange(): void {
    this.modelChange.emit(this.model);
  }
}
