import { GeoLocation } from './geolocation.model';

describe(typeof GeoLocation.name, () => {
  it('calculate distance', () => {
    const swcodeLocation = new GeoLocation(51.57058894079047, 8.105135117592331);
    const brauhausLocation = new GeoLocation(51.569058358290036, 8.107356707042019);
    const distanceMeters = 229;

    expect(swcodeLocation.distanceTo(brauhausLocation)).toBe(distanceMeters);
  });
});
