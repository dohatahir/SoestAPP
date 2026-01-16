import { TestBed } from '@angular/core/testing';
import { DistanceFormatPipe } from './distance-format.pipe';

describe('DistanceFormatPipe', () => {
  let pipe: DistanceFormatPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DistanceFormatPipe],
      providers: [DistanceFormatPipe],
    });

    pipe = TestBed.inject(DistanceFormatPipe);
  });

  it('should return 0 if value is null or undefined', () => {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(pipe.transform(null!)).toBe(0);
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(pipe.transform(undefined!)).toBe(0);
  });

  it('should return the rounded meter value for distances below 1000', () => {
    const distance = 500.49;
    expect(pipe.transform(distance)).toBe(500);
  });

  it('should return the rounded kilometre value for distances of 1000 meters and above', () => {
    const distance = 1500;
    expect(pipe.transform(distance)).toBe(2);
  });

  it('should handle exactly 1000 meters as 1 kilometre', () => {
    expect(pipe.transform(1000)).toBe(1);
  });
});
