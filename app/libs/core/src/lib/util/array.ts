// Example: For 5, returns [0,1,2,3,4]
export function enumerate(count: number): number[] {
  if (count < 1) return [];
  return Array.from(new Array(count).keys());
}
