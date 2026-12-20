import { useState } from "react";

import {
  GitCompareArrows,
  MapPin,
  Plus,
  Trash2,
  Trophy,
  LoaderCircle,
  AlertTriangle,
  Clock,
  BarChart3
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

import { ACTIVITIES } from "../constants/app";
import LocationSearch from "../components/common/LocationSearch";
import useLocationContext from "../hooks/useLocationContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "").replace(/\/api\/v1$/, "");

const TOOLTIP_STYLE = {
  backgroundColor: "#111e31",
  border: "1px solid #334155",
  borderRadius: "12px",
  color: "#f8fafc"
};

function formatTime(value) {
  return value
    ? value.replace("T", " ")
    : "Unavailable";
}

function formatScore(value) {
  return value == null
    ? "N/A"
    : `${value}/100`;
}

function StatCard({ label, value }) {
  return (
    <div className="glass-panel p-5">
      <p className="text-sm text-slate-400">
        {label}
      </p>

      <p className="mt-3 text-2xl font-bold text-sky-400">
        {value ?? "N/A"}
      </p>
    </div>
  );
}

export default function CompareLocationsPage() {

  const { location } = useLocationContext();

  const [locations, setLocations] = useState([
    location,
    {
      name: "Delhi",
      state: "Delhi",
      country: "India",
      latitude: 28.65195,
      longitude: 77.23149
    }
  ]);

  const [activity, setActivity] =
    useState("walking");

  const [forecastHours, setForecastHours] =
    useState(24);

  const [result, setResult] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  function resetResult() {
    setResult(null);
    setError("");
  }

  function updateLocation(index, selected) {

    setLocations((previous) =>
      previous.map((item, i) =>
        i === index ? selected : item
      )
    );

    resetResult();
  }

  function addLocation() {

    if (locations.length >= 5) return;

    setLocations((previous) => [
      ...previous,
      null
    ]);

    resetResult();
  }

  function removeLocation(index) {

    if (locations.length <= 2) return;

    setLocations((previous) =>
      previous.filter((_, i) => i !== index)
    );

    resetResult();
  }

  async function handleCompare() {

    setError("");
    setResult(null);

    if (locations.some((item) => !item)) {
      setError("Please select all locations.");
      return;
    }

    const keys = locations.map(
      (item) =>
        `${item.latitude},${item.longitude}`
    );

    if (new Set(keys).size !== keys.length) {
      setError("Please select different locations.");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/v1/compare/`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            locations: locations.map((item) => ({
              name: item.name,
              state: item.state ?? null,
              country: item.country ?? null,
              latitude: item.latitude,
              longitude: item.longitude
            })),
            activity,
            forecast_hours: forecastHours
          })
        }
      );

      const payload = await response.json();

      if (!response.ok || payload.status !== "success") {
        throw new Error(
          typeof payload.detail === "string"
            ? payload.detail
            : "Unable to compare locations."
        );
      }

      setResult(payload.data);

    } catch (err) {

      setError(
        err.message || "Comparison failed."
      );

    } finally {

      setLoading(false);

    }
  }

  const rankings = result?.rankings || [];

  const chartData = rankings.map((item) => ({
    name: [
      item.location.name,
      item.location.state
    ].filter(Boolean).join(", "),
    comparison: item.comparison_score,
    average: item.average_suitability,
    maximum: item.maximum_suitability
  }));

  const bestLocation = result?.best_location;

  const bestName =
    typeof bestLocation === "string"
      ? bestLocation
      : bestLocation?.location?.name ||
        bestLocation?.name;

  return (
    <section className="space-y-6">

      {/* Page Header */}

      <div>

        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Compare Locations
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Compare environmental conditions and activity
          suitability across Indian cities.
        </p>

      </div>

      {/* Location Selection */}

      <div className="glass-panel space-y-5 p-5 sm:p-6">

        <div className="flex items-center gap-3">

          <MapPin
            size={23}
            className="text-sky-400"
          />

          <h2 className="font-semibold text-white">
            Select Locations
          </h2>

        </div>

        <p className="text-sm text-slate-400">
          Select between 2 and 5 different locations.
        </p>

        {locations.map((item, index) => (

          <div
            key={index}
            className="rounded-xl border border-slate-700 p-4"
          >

            <div className="mb-3 flex items-center justify-between">

              <span className="text-sm font-medium text-white">
                Location {index + 1}
              </span>

              {locations.length > 2 && (

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => removeLocation(index)}
                  aria-label={`Remove location ${index + 1}`}
                  className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={17} />
                </button>

              )}

            </div>

            <fieldset disabled={loading}>

              <LocationSearch
                key={`${index}-${item?.latitude}-${item?.longitude}`}
                selectedLocation={item}
                onSelect={(selected) =>
                  updateLocation(index, selected)
                }
              />

            </fieldset>

            {item && (

              <p className="mt-3 text-xs text-slate-400">
                {[
                  item.name,
                  item.state,
                  item.country
                ].filter(Boolean).join(", ")}
              </p>

            )}

          </div>

        ))}

        {locations.length < 5 && (

          <button
            onClick={addLocation}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl
            border border-sky-500/20 bg-sky-500/10
            px-4 py-3 text-sm text-sky-400"
          >

            <Plus size={18} />

            Add Location

          </button>

        )}

      </div>

      {/* Comparison Filters */}

      <div className="glass-panel space-y-5 p-5 sm:p-6">

        <h2 className="font-semibold text-white">
          Comparison Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>

            <label
              htmlFor="compare-activity"
              className="mb-2 block text-sm text-slate-400"
            >
              Activity
            </label>

            <select
              id="compare-activity"
              disabled={loading}
              value={activity}
              onChange={(event) => {
                setActivity(event.target.value);
                resetResult();
              }}
              className="w-full rounded-xl border
              border-slate-700 bg-slate-900
              px-4 py-3 text-white"
            >

              {ACTIVITIES.map((item) => (

                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>

              ))}

            </select>

          </div>

          <div>

            <label
              htmlFor="compare-duration"
              className="mb-2 block text-sm text-slate-400"
            >
              Forecast Duration
            </label>

            <select
              id="compare-duration"
              disabled={loading}
              value={forecastHours}
              onChange={(event) => {
                setForecastHours(Number(event.target.value));
                resetResult();
              }}
              className="w-full rounded-xl border
              border-slate-700 bg-slate-900
              px-4 py-3 text-white"
            >

              {[12, 24, 48].map((hours) => (

                <option key={hours} value={hours}>
                  {hours} Hours
                </option>

              ))}

            </select>

          </div>

        </div>

        <button
          onClick={handleCompare}
          disabled={loading}
          className="flex w-full items-center justify-center
          gap-3 rounded-xl bg-sky-600 px-5 py-4
          font-semibold text-white hover:bg-sky-500
          disabled:cursor-not-allowed disabled:opacity-50"
        >

          {loading ? (
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
          ) : (
            <GitCompareArrows size={20} />
          )}

          {loading
            ? "Comparing Locations..."
            : "Compare Locations"}

        </button>

      </div>

      {/* Loading State */}

      {loading && (

        <div className="glass-panel flex min-h-64
          flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={40}
            className="animate-spin text-sky-400"
          />

          <p className="text-sm text-slate-400">
            Fetching and comparing environmental forecasts...
          </p>

        </div>

      )}

      {/* Error State */}

      {error && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl
          border border-red-500/20 bg-red-500/5 p-5"
        >

          <AlertTriangle
            size={22}
            className="shrink-0 text-red-400"
          />

          <p className="text-sm text-red-300">
            {error}
          </p>

        </div>

      )}

      {/* Comparison Results */}

      {!loading && result && (

        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              label="Locations Requested"
              value={result.locations_requested}
            />

            <StatCard
              label="Locations Successful"
              value={result.locations_successful}
            />

            <StatCard
              label="Common Forecast Hours"
              value={result.common_forecast_hours}
            />

            <StatCard
              label="Locations Failed"
              value={result.locations_failed}
            />

          </div>

          {/* Best Location */}

          <div className="glass-panel p-6">

            <div className="flex items-center gap-3">

              <Trophy
                size={26}
                className="text-amber-400"
              />

              <h2 className="font-semibold text-white">
                Best Recommended Location
              </h2>

            </div>

            <h3 className="mt-5 text-3xl font-bold text-sky-400">

              {bestName ||
                "No location recommended"}

            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {result.message}
            </p>

            <p className="mt-3 text-xs capitalize text-slate-500">
              Selected activity: {activity}
            </p>

          </div>

          {/* Failed Locations */}

          {result.failed_locations?.length > 0 && (

            <div className="rounded-xl border
              border-amber-500/20 bg-amber-500/5 p-5">

              <h2 className="font-semibold text-amber-400">
                Some locations could not be compared
              </h2>

              {result.failed_locations.map((item, index) => (

                <p
                  key={index}
                  className="mt-3 text-sm text-slate-400"
                >

                  {item.location?.name ||
                    item.name ||
                    "Unknown location"}

                  {": "}

                  {item.error ||
                    "Forecast data unavailable."}

                </p>

              ))}

            </div>

          )}

          {/* Location Rankings */}

          {rankings.length > 0 && (

            <>

              <div className="glass-panel space-y-5 p-6">

                <h2 className="font-semibold text-white">
                  Location Rankings
                </h2>

                {rankings.map((item) => (

                  <div
                    key={item.rank}
                    className="rounded-xl border border-slate-700 p-5"
                  >

                    <div className="flex flex-wrap
                      items-center justify-between gap-3">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10
                          items-center justify-center rounded-xl
                          bg-sky-500/10 font-bold text-sky-400">

                          #{item.rank}

                        </div>

                        <div>

                          <h3 className="font-semibold text-white">
                            {item.location.name}
                          </h3>

                          <p className="text-xs text-slate-400">
                            {item.location.state}
                          </p>

                        </div>

                      </div>

                      <div className="text-right">

                        <p className="text-xl font-bold text-sky-400">
                          {formatScore(item.comparison_score)}
                        </p>

                        <p className="text-xs text-slate-500">
                          Comparison Score
                        </p>

                      </div>

                    </div>

                    <div className="mt-4 h-2.5 overflow-hidden
                      rounded-full bg-slate-800">

                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{
                          width: `${item.comparison_score ?? 0}%`
                        }}
                      />

                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">

                      {[
                        {
                          label: "Average Suitability",
                          value: formatScore(item.average_suitability)
                        },
                        {
                          label: "Maximum Suitability",
                          value: formatScore(item.maximum_suitability)
                        },
                        {
                          label: "Recommended Hours",
                          value: item.recommended_hours
                        },
                        {
                          label: "Recommended Hours Percentage",
                          value:
                            item.recommended_hours_percentage == null
                              ? "N/A"
                              : `${item.recommended_hours_percentage}%`
                        },
                        {
                          label: "Current US AQI",
                          value:
                            item.current_conditions?.aqi?.aqi
                        },
                        {
                          label: "Current Temperature",
                          value:
                            item.current_conditions?.temperature == null
                              ? "N/A"
                              : `${item.current_conditions.temperature}°C`
                        }
                      ].map((metric) => (

                        <div
                          key={metric.label}
                          className="rounded-lg bg-slate-900/70 p-3"
                        >

                          <p className="text-xs text-slate-400">
                            {metric.label}
                          </p>

                          <p className="mt-2 font-semibold text-white">
                            {metric.value ?? "N/A"}
                          </p>

                        </div>

                      ))}

                    </div>

                    <div className="mt-5 flex items-start gap-2">

                      <Clock
                        size={16}
                        className="shrink-0 text-sky-400"
                      />

                      <div className="text-xs text-slate-400">

                        Best upcoming hour:{" "}

                        <span className="text-white">
                          {formatTime(item.best_hour?.time)}
                        </span>

                        <p className="mt-1">
                          {item.timezone}
                        </p>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

              {/* Comparison Chart */}

              <div className="glass-panel p-6">

                <div className="flex items-center gap-3">

                  <BarChart3
                    size={23}
                    className="text-sky-400"
                  />

                  <h2 className="font-semibold text-white">
                    Comparative Suitability Analysis
                  </h2>

                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Comparison scores and activity suitability
                  across common forecast hours.
                </p>

                <div className="mt-6 h-80 min-w-0">

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <BarChart data={chartData}>

                      <CartesianGrid
                        stroke="#263449"
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="name"
                        stroke="#94a3b8"
                        fontSize={11}
                      />

                      <YAxis
                        domain={[0, 100]}
                        stroke="#94a3b8"
                        fontSize={11}
                      />

                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: "12px"
                        }}
                      />

                      <Bar
                        dataKey="comparison"
                        name="Comparison Score"
                        fill="#38bdf8"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="average"
                        name="Average Suitability"
                        fill="#22c55e"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="maximum"
                        name="Maximum Suitability"
                        fill="#a78bfa"
                        radius={[5, 5, 0, 0]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>

              {/* Methodology */}

              <div className="glass-panel p-6">

                <h2 className="font-semibold text-white">
                  How are locations ranked?
                </h2>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">

                  {[
                    {
                      label: "Average Suitability",
                      weight: "50%"
                    },
                    {
                      label: "Maximum Suitability",
                      weight: "30%"
                    },
                    {
                      label: "Recommended Hours",
                      weight: "20%"
                    }
                  ].map((item) => (

                    <div
                      key={item.label}
                      className="rounded-xl bg-slate-900/70 p-4"
                    >

                      <p className="text-2xl font-bold text-sky-400">
                        {item.weight}
                      </p>

                      <p className="mt-2 text-sm text-slate-400">
                        {item.label}
                      </p>

                    </div>

                  ))}

                </div>

                <p className="mt-5 text-sm leading-relaxed text-slate-400">
                  Locations are evaluated using common forecast
                  timestamps. The comparison score is a weighted
                  ranking metric, not an individual activity
                  suitability score or safety probability.
                </p>

              </div>

            </>

          )}

          {/* Disclaimer */}

          <div className="flex items-start gap-3 rounded-xl
            border border-amber-500/20 bg-amber-500/5 p-4">

            <AlertTriangle
              size={19}
              className="shrink-0 text-amber-400"
            />

            <p className="text-xs leading-relaxed text-slate-400">
              {result.disclaimer}
              {" "}Recommendations are based on environmental
              forecasts and heuristic scoring. Follow official
              advisories and verify local conditions.
            </p>

          </div>

        </>

      )}

    </section>
  );
}