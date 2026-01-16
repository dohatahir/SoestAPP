import { TestBed } from '@angular/core/testing';
import { TimeFormatPipe } from './time-format.pipe';
import { TranslocoService } from '@jsverse/transloco';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('TimeFormatPipe', () => {
  let pipe: TimeFormatPipe;
  let translateServiceMock: { translate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    translateServiceMock = {
      translate: vi.fn().mockImplementation((key) => {
        if (key === 'ui.time-format.end_of_day') {
          return 'End of day';
        }
        return key;
      }),
    };

    TestBed.configureTestingModule({
      providers: [TimeFormatPipe, { provide: TranslocoService, useValue: translateServiceMock }],
    });

    pipe = TestBed.inject(TimeFormatPipe);
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format "HH:MM:SS" string to "HH:MM"', () => {
    const time = '13:45:30';
    expect(pipe.transform(time)).toBe('13:45');
  });

  it('should format "HH:MM" string to "HH:MM"', () => {
    const time = '08:20';
    expect(pipe.transform(time)).toBe('08:20');
  });

  it('should handle invalid time formats gracefully', () => {
    const invalidTime = 'invalid';
    expect(pipe.transform(invalidTime)).toBe('invalid');
  });

  it('should return the original string if it contains less than 2 parts', () => {
    const incompleteTime = '12';
    expect(pipe.transform(incompleteTime)).toBe('12');
  });

  it('should return translated text for end of day time (23:59)', () => {
    const endOfDayTime = '23:59';
    expect(pipe.transform(endOfDayTime)).toBe('End of day');
    expect(translateServiceMock.translate).toHaveBeenCalledWith('ui.time-format.end_of_day');
  });
});
