import { getDistance } from 'geolib';

export class GeoLocation {
  latitude: number;
  longitude: number;

  constructor(latitude: number, longitude: number) {
    this.latitude = latitude;
    this.longitude = longitude;
  }

  public distanceTo(other: GeoLocation): number {
    return getDistance(
      { latitude: this.latitude, longitude: this.longitude },
      { latitude: other.latitude, longitude: other.longitude },
    );
  }
}
