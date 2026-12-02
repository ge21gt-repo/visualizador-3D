export const convertDMS = (lat: number, lng: number) => {
  const convert = (val: number) => {
    const absolute = Math.abs(val);
    const degrees = Math.floor(absolute);
    const minutesNotTruncated = (absolute - degrees) * 60;
    const minutes = Math.floor(minutesNotTruncated);
    const seconds = Math.floor((minutesNotTruncated - minutes) * 60);
    const isLng = val === lng;
    const direction = degrees >= 0 ? (isLng ? "E" : "N") : isLng ? "W" : "S";

    return degrees + "°" + minutes + "'" + seconds + '"' + direction;
  };

  return [convert(lat), convert(lng)];
};
