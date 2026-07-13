import * as Location from "expo-location";

export async function getCurrentPosition(): Promise<{ coords: { longitude: number; latitude: number; speed: number | null } } | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      coords: {
        longitude: location.coords.longitude,
        latitude: location.coords.latitude,
        speed: location.coords.speed,
      },
    };
  } catch {
    return null;
  }
}

export async function watchPosition(callback: (location: { longitude: number; latitude: number; speed: number | null }) => void): Promise<Location.LocationSubscription | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    return await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
      },
      (location) => {
        callback({
          longitude: location.coords.longitude,
          latitude: location.coords.latitude,
          speed: location.coords.speed,
        });
      }
    );
  } catch {
    return null;
  }
}
