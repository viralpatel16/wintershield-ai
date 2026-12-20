import {
  useState,
  useEffect,
  useCallback
} from "react";

import {
  getDashboard
} from "../services/environmentService";

import {
  getErrorMessage
} from "../services/api";

export default function useDashboard(
  location,
  activity = "walking",
  forecastHours = 48
) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const latitude = location?.latitude;
  const longitude = location?.longitude;

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (latitude == null || longitude == null) {
      return;
    }

    const controller = new AbortController();

    async function fetchDashboard() {
      setLoading(true);
      setError(null);
      setData(null);
      setLastUpdated(null);

      try {
        const result = await getDashboard(
          latitude,
          longitude,
          activity,
          forecastHours,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setData(result);
          setLastUpdated(new Date());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => controller.abort();

  }, [
    latitude,
    longitude,
    activity,
    forecastHours,
    refreshKey
  ]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh
  };
}