import { TestBed } from '@angular/core/testing';
import { UnitTranslationPipe } from './unit-translation.pipe';

describe('UnitTranslationPipe', () => {
  let pipe: UnitTranslationPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UnitTranslationPipe],
      providers: [UnitTranslationPipe],
    });
    pipe = TestBed.inject(UnitTranslationPipe);
  });

  it('should return an empty string if value is null or undefined', () => {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(pipe.transform(null!)).toBe('');
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(pipe.transform(undefined!)).toBe('');
  });

  it('should return "ui.units.meter" for values below 1000', () => {
    expect(pipe.transform(0)).toBe('ui.units.meter');
    expect(pipe.transform(1)).toBe('ui.units.meter');
    expect(pipe.transform(999.99)).toBe('ui.units.meter');
  });

  it('should return "ui.units.kilometer" for values of 1000 and above', () => {
    expect(pipe.transform(1000)).toBe('ui.units.kilometer');
    expect(pipe.transform(1500)).toBe('ui.units.kilometer');
    expect(pipe.transform(12345)).toBe('ui.units.kilometer');
  });
});
