import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimeBoundaryEditorComponent } from './time-boundary-editor.component';
import { format, parse } from 'date-fns';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'p-calendar',
  template: '<div></div>',
  standalone: true,
})
class MockCalendarComponent {
  @Input() ngModel: any;
  @Input() dateFormat!: string;
  @Input() placeholder!: string;
  @Input() appendTo!: string;
  @Input() minDate!: Date;
  @Input() timeOnly!: boolean;
  @Input() hourFormat!: string;
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'p-selectButton',
  template: '<div></div>',
  standalone: true,
})
class MockSelectButtonComponent {
  @Input() options!: any[];
  @Input() ngModel: any;
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'p-inputText',
  template: '<div></div>',
  standalone: true,
})
class MockInputTextComponent {
  @Input() ngModel: any;
  @Input() placeholder!: string;
}

describe('TimeBoundaryEditorComponent', () => {
  let component: TimeBoundaryEditorComponent;
  let fixture: ComponentFixture<TimeBoundaryEditorComponent>;
  let mockDate: Date;

  beforeEach(async () => {
    mockDate = new Date(2025, 3, 14);
    vi.useFakeTimers();
    vi.setSystemTime(mockDate);

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TimeBoundaryEditorComponent,
        MockCalendarComponent,
        MockSelectButtonComponent,
        MockInputTextComponent,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeBoundaryEditorComponent);
    component = fixture.componentInstance;

    component.model = {
      from: null,
      to: null,
      closed: false,
    };

    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input properties', () => {
    it('should have default values for input properties', () => {
      expect(component.withDescription).toBe(false);
      expect(component.withStatus).toBe(true);
      expect(component.withDate).toBe(false);
    });
  });

  describe('isStartTimeSet', () => {
    it('should return false when from is null', () => {
      component.model.from = null;
      expect(component.isStartTimeSet()).toBe(false);
    });

    it('should return true when from is 00:00:00', () => {
      component.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      expect(component.isStartTimeSet()).toBe(true);
    });

    it('should return false when from is not 00:00:00', () => {
      component.model.from = parse('08:30:00', 'HH:mm:ss', new Date());
      expect(component.isStartTimeSet()).toBe(false);
    });
  });

  describe('isEndTimeSet', () => {
    it('should return false when to is null', () => {
      component.model.to = null;
      expect(component.isEndTimeSet()).toBe(false);
    });

    it('should return true when to is 23:59:00', () => {
      component.model.to = parse('23:59:00', 'HH:mm:ss', new Date());
      expect(component.isEndTimeSet()).toBe(true);
    });

    it('should return false when to is not 23:59:00', () => {
      component.model.to = parse('18:00:00', 'HH:mm:ss', new Date());
      expect(component.isEndTimeSet()).toBe(false);
    });
  });

  describe('getStatus', () => {
    it('should return true when both start and end times are set', () => {
      component.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      component.model.to = parse('23:59:00', 'HH:mm:ss', new Date());
      component.model.closed = false;
      expect(component.getStatus()).toBe(true);
    });

    it('should return false when start time is not set', () => {
      component.model.from = null;
      component.model.to = parse('23:59:00', 'HH:mm:ss', new Date());
      component.model.closed = false;
      expect(component.getStatus()).toBe(false);
    });

    it('should return false when end time is not set', () => {
      component.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      component.model.to = null;
      component.model.closed = false;
      expect(component.getStatus()).toBe(false);
    });

    it('should return true when closed is true', () => {
      component.model.closed = true;
      component.model.from = null;
      component.model.to = null;
      expect(component.getStatus()).toBe(true);
    });
  });

  describe('isClosed', () => {
    it('should return true when model.closed is true', () => {
      component.model.closed = true;
      expect(component.isClosed()).toBe(true);
    });

    it('should return false when model.closed is false', () => {
      component.model.closed = false;
      expect(component.isClosed()).toBe(false);
    });
  });

  describe('onAllDayChange', () => {
    it('should set all day time boundaries when checked is true', () => {
      const event = { target: { checked: true } };
      component.onAllDayChange(event);

      expect(format(component.model.from as Date, 'HH:mm:ss')).toBe('00:00:00');
      expect(format(component.model.to as Date, 'HH:mm:ss')).toBe('23:59:00');
    });

    it('should clear time boundaries when checked is false', () => {
      const event = { target: { checked: false } };
      component.model.from = parse('00:00:00', 'HH:mm:ss', new Date());
      component.model.to = parse('23:59:00', 'HH:mm:ss', new Date());

      component.onAllDayChange(event);

      expect(component.model.from).toBeNull();
      expect(component.model.to).toBeNull();
    });

    it('should emit modelChange event', () => {
      const emitSpy = vi.spyOn(component.modelChange, 'emit');
      const event = { target: { checked: true } };

      component.onAllDayChange(event);

      expect(emitSpy).toHaveBeenCalledWith(component.model);
    });
  });

  describe('setBoundaryTime', () => {
    it('should set start time to 00:00:00 when start boundary is checked', () => {
      const event = { target: { checked: true } };
      component.setBoundaryTime('start', event);

      expect(format(component.model.from as Date, 'HH:mm:ss')).toBe('00:00:00');
    });

    it('should set end time to 23:59:00 when end boundary is checked', () => {
      const event = { target: { checked: true } };
      component.setBoundaryTime('end', event);

      expect(format(component.model.to as Date, 'HH:mm:ss')).toBe('23:59:00');
    });

    it('should clear start time when start boundary is unchecked', () => {
      const event = { target: { checked: false } };
      component.model.from = parse('00:00:00', 'HH:mm:ss', new Date());

      component.setBoundaryTime('start', event);

      expect(component.model.from).toBeNull();
    });

    it('should clear end time when end boundary is unchecked', () => {
      const event = { target: { checked: false } };
      component.model.to = parse('23:59:00', 'HH:mm:ss', new Date());

      component.setBoundaryTime('end', event);

      expect(component.model.to).toBeNull();
    });

    it('should emit modelChange event', () => {
      const emitSpy = vi.spyOn(component.modelChange, 'emit');
      const event = { target: { checked: true } };

      component.setBoundaryTime('start', event);

      expect(emitSpy).toHaveBeenCalledWith(component.model);
    });
  });

  describe('onStatusChange', () => {
    it('should set closed status from event', () => {
      const event = { value: true };
      component.onStatusChange(event);

      expect(component.model.closed).toBe(true);
    });

    it('should clear time boundaries when closed is true', () => {
      const event = { value: true };
      component.model.from = parse('08:00:00', 'HH:mm:ss', new Date());
      component.model.to = parse('17:00:00', 'HH:mm:ss', new Date());

      component.onStatusChange(event);

      expect(component.model.from).toBeNull();
      expect(component.model.to).toBeNull();
    });

    it('should emit modelChange event', () => {
      const emitSpy = vi.spyOn(component.modelChange, 'emit');
      const event = { value: false };

      component.onStatusChange(event);

      expect(emitSpy).toHaveBeenCalledWith(component.model);
    });
  });

  describe('onDateChange', () => {
    it('should emit modelChange event', () => {
      const emitSpy = vi.spyOn(component.modelChange, 'emit');

      component.onDateChange();

      expect(emitSpy).toHaveBeenCalledWith(component.model);
    });
  });

  describe('statusOptions', () => {
    it('should have correct status options', () => {
      expect(component.statusOptions).toEqual([
        { label: 'Geschlossen', value: true },
        { label: 'Geöffnet', value: false },
      ]);
    });
  });

  describe('today property', () => {
    it('should be initialized with current date', () => {
      expect(component.today.getFullYear()).toBe(mockDate.getFullYear());
      expect(component.today.getMonth()).toBe(mockDate.getMonth());
      expect(component.today.getDate()).toBe(mockDate.getDate());
    });
  });
});
