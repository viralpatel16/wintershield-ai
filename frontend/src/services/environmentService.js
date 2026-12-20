import api from "./api";

export async function checkBackendHealth() {
  const response = await api.get("/health");
  return response.data;
}

export async function searchLocations(
  name,
  count = 10,
  signal
) {
  const response = await api.get("/locations/search", {
    params: {
      name,
      count,
      country_code: "IN"
    },
    signal
  });

  return response.data.data;
}

export async function getWeather(
  latitude,
  longitude
) {
  const response = await api.get("/weather/", {
    params: { latitude, longitude }
  });

  return response.data.data;
}

export async function getAirQuality(
  latitude,
  longitude
) {
  const response = await api.get("/air-quality/", {
    params: { latitude, longitude }
  });

  return response.data.data;
}

export async function getEnvironment(
  latitude,
  longitude
) {
  const response = await api.get("/environment/", {
    params: { latitude, longitude }
  });

  return response.data.data;
}

export async function getDashboard(
  latitude,
  longitude,
  activity = "walking",
  forecastHours = 48,
  signal
) {
  const response = await api.get("/dashboard/", {
    params: {
      latitude,
      longitude,
      activity,
      forecast_hours: forecastHours
    },
    signal
  });

  return response.data.data;
}

export async function getRisk(
  latitude,
  longitude
) {
  const response = await api.get("/risk/", {
    params: { latitude, longitude }
  });

  return response.data.data;
}

export async function getActivities(
  latitude,
  longitude
) {
  const response = await api.get("/activities/", {
    params: { latitude, longitude }
  });

  return response.data.data;
}

export async function getRecommendations(
  latitude,
  longitude,
  activity = "walking",
  forecastHours = 48,
  topN = 3
) {
  const response = await api.get("/recommendations/", {
    params: {
      latitude,
      longitude,
      activity,
      forecast_hours: forecastHours,
      top_n: topN
    }
  });

  return response.data.data;
}

export async function compareLocations(
  locations,
  activity = "walking",
  forecastHours = 24
) {
  const response = await api.post("/compare/", {
    locations,
    activity,
    forecast_hours: forecastHours
  });

  return response.data.data;
}