import { enumerate } from './array';

describe('array', () => {
  it('enumerates simple', () => {
    expect(enumerate(1)).toEqual([0]);
    expect(enumerate(5)).toEqual([0, 1, 2, 3, 4]);
  });

  it('enumerates edge cases', () => {
    expect(enumerate(0)).toEqual([]);
    expect(enumerate(-10)).toEqual([]);
  });
});
