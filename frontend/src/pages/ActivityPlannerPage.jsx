import { useState } from "react";

import {
  CalendarClock,
  Clock,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  MapPin,
  Activity
} from "lucide-react";

import { ACTIVITIES } from "../constants/app";
import LocationSearch from "../components/common/LocationSearch";
import useLocationContext from "../hooks/useLocationContext";
import useDashboard from "../hooks/useDashboard";

function formatTime(value) {
  return value ? value.replace("T", " ") : "Unavailable";
}

function getColor(score) {
  if (score == null) return "#94a3b8";
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#eab308";
  if (score >= 40) return "#f97316";
  return "#ef4444";
}

function SummaryCard({ label, value, subtitle, color = "#38bdf8" }) {
  return (
    <div className="glass-panel p-5">
      <p className="text-sm text-slate-400">{label}</p>

      <p
        className="mt-3 break-words text-2xl font-bold"
        style={{ color }}
      >
        {value ?? "N/A"}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

export default function ActivityPlannerPage() {

  const { location, setLocation } = useLocationContext();

  const [activity, setActivity] = useState("walking");
  const [forecastHours, setForecastHours] = useState(24);

  const {
    data,
    loading,
    error,
    refresh
  } = useDashboard(location, activity, forecastHours);

  const result = data?.recommendations;
  const bestHour = result?.best_hour;
  const statistics = result?.statistics;
  const windows = result?.recommended_windows || [];
  const hourly = result?.hourly_forecast || [];

  return (
    <section className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Activity Planner
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Discover favourable environmental conditions
            for your outdoor activities.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl
          border border-sky-500/20 bg-sky-500/10
          px-4 py-3 text-sm text-sky-400"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* Location Selection */}

      <div className="glass-panel space-y-4 p-5">

        <div className="flex items-center gap-2">
          <MapPin size={19} className="text-sky-400" />
          <h2 className="font-semibold text-white">
            Select Location
          </h2>
        </div>

        <LocationSearch
          selectedLocation={location}
          onSelect={setLocation}
        />

        <p className="text-xs text-slate-400">
          {[location.name, location.state, location.country]
            .filter(Boolean)
            .join(", ")}
        </p>

      </div>

      {/* Activity Selection */}

      <div className="glass-panel p-5">

        <h2 className="mb-4 font-semibold text-white">
          Choose Your Activity
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">

          {ACTIVITIES.map((item) => {

            const Icon = item.icon;
            const selected = activity === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActivity(item.id)}
                aria-pressed={selected}
                className={`flex flex-col items-center gap-3
                  rounded-xl border p-5 transition-colors
                  ${
                    selected
                      ? "border-sky-500/50 bg-sky-500/10 text-sky-400"
                      : "border-slate-700 bg-slate-900/40 text-slate-400 hover:border-slate-500"
                  }`}
              >

                <Icon size={28} />

                <span className="text-sm font-medium">
                  {item.name}
                </span>

              </button>
            );

          })}

        </div>

        {/* Forecast Duration */}

        <div className="mt-6">

          <p className="mb-3 text-sm text-slate-400">
            Forecast duration
          </p>

          <div className="flex flex-wrap gap-2">

            {[12, 24, 48].map((hours) => (

              <button
                key={hours}
                onClick={() => setForecastHours(hours)}
                aria-pressed={forecastHours === hours}
                className={`rounded-lg border px-4 py-2 text-sm
                  ${
                    forecastHours === hours
                      ? "border-sky-500/40 bg-sky-500/10 text-sky-400"
                      : "border-slate-700 text-slate-400"
                  }`}
              >
                {hours} Hours
              </button>

            ))}

          </div>

        </div>

      </div>

      {/* Loading */}

      {loading && (
        <div className="glass-panel flex min-h-72
          flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={38}
            className="animate-spin text-sky-400"
          />

          <p className="text-sm text-slate-400">
            Analyzing activity suitability...
          </p>

        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="glass-panel p-6">

          <AlertTriangle
            size={28}
            className="mb-3 text-red-400"
          />

          <h2 className="font-semibold text-red-400">
            Unable to generate recommendations
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error}
          </p>

          <button
            onClick={refresh}
            className="mt-4 rounded-lg bg-sky-500/10
            px-4 py-2 text-sky-400"
          >
            Try Again
          </button>

        </div>
      )}

      {!loading && !error && result && (

        <>

          {/* Recommendation Summary */}

          <div className="glass-panel p-6">

            <div className="flex items-center gap-3">

              <CalendarClock
                size={25}
                className="text-sky-400"
              />

              <h2 className="font-semibold text-white">
                Activity Recommendation
              </h2>

            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {result.message}
            </p>

            <p className="mt-3 text-xs text-slate-500">
              Timezone: {result.timezone}
              {" · "}
              Available forecast hours: {result.forecast_records_available}
            </p>

          </div>

          {/* Summary KPIs */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <SummaryCard
              label="Best Suitability"
              value={
                bestHour?.suitability_score == null
                  ? "Unavailable"
                  : `${bestHour.suitability_score}/100`
              }
              subtitle={bestHour?.suitability_level || "No recommended hour"}
              color={getColor(bestHour?.suitability_score)}
            />

            <SummaryCard
              label="Best Upcoming Hour"
              value={formatTime(bestHour?.time)}
              subtitle={result.timezone}
            />

            <SummaryCard
              label="Average Suitability"
              value={
                statistics?.average_suitability == null
                  ? "N/A"
                  : `${statistics.average_suitability}/100`
              }
              subtitle="Across valid forecast hours"
              color={getColor(statistics?.average_suitability)}
            />

            <SummaryCard
              label="Valid Forecast Hours"
              value={result.valid_records}
              subtitle={`${result.invalid_records ?? 0} invalid records`}
            />

          </div>

          {/* Best Hour Details */}

          {bestHour && (
            <div className="glass-panel p-6">

              <div className="flex items-center gap-3">
                <Activity
                  size={22}
                  className="text-sky-400"
                />

                <h2 className="font-semibold text-white">
                  Best Hour Details
                </h2>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">

                {[
                  {
                    label: "AQI Category",
                    value: bestHour.aqi_category
                  },
                  {
                    label: "Environmental Risk",
                    value: bestHour.environmental_risk_score
                  },
                  {
                    label: "Dominant Risk Factor",
                    value: bestHour.dominant_risk_factor
                      ?.replaceAll("_", " ")
                  }
                ].map((item) => (

                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-900/70 p-4"
                  >
                    <p className="text-xs text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-2 font-semibold capitalize text-white">
                      {item.value ?? "N/A"}
                    </p>
                  </div>

                ))}

              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                {bestHour.recommendation}
              </p>

              {bestHour.warnings?.length > 0 && (
                <div className="mt-4 rounded-xl
                  border border-amber-500/20
                  bg-amber-500/5 p-4">

                  <p className="mb-2 text-sm font-medium text-amber-400">
                    Important Warnings
                  </p>

                  {bestHour.warnings.map((warning, index) => (
                    <p
                      key={index}
                      className="mt-1 text-xs leading-relaxed text-slate-400"
                    >
                      • {warning}
                    </p>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* Recommended Windows */}

          <div className="glass-panel p-6">

            <div className="flex items-center gap-3">
              <Clock size={22} className="text-sky-400" />

              <h2 className="font-semibold text-white">
                Recommended Time Windows
              </h2>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Consecutive forecast hours with favourable
              or caution-level suitability.
            </p>

            <div className="mt-5 space-y-4">

              {windows.length === 0 && (
                <p className="text-sm text-slate-400">
                  No recommended time windows available.
                </p>
              )}

              {windows.map((window, index) => (

                <div
                  key={`${window.start_time}-${index}`}
                  className="rounded-xl border border-slate-700
                  bg-slate-900/50 p-5"
                >

                  <div className="flex flex-wrap items-center
                    justify-between gap-3">

                    <p className="font-medium text-white">
                      Window {index + 1}
                    </p>

                    <span
                      className="text-lg font-bold"
                      style={{
                        color: getColor(window.average_suitability)
                      }}
                    >
                      {window.average_suitability ?? "N/A"}/100
                    </span>

                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-400">

                    <p>
                      Start: {formatTime(window.start_time)}
                    </p>

                    <p>
                      End: {formatTime(window.end_time)}
                    </p>

                    <p>
                      Forecast window: {window.duration_hours} hours
                    </p>

                  </div>

                </div>

              ))}

            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              A recommended window does not mean you should
              perform the activity continuously throughout
              that period.
            </p>

          </div>

          {/* Hourly Suitability */}

          <div className="glass-panel p-6">

            <h2 className="font-semibold text-white">
              Hourly Activity Suitability
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Forecast times are shown in {result.timezone}.
            </p>

            <div className="mt-5 overflow-x-auto">

              <table className="w-full min-w-[620px] text-left text-sm">

                <thead className="border-b border-slate-700 text-xs text-slate-400">

                  <tr>
                    <th className="p-3">Forecast Time</th>
                    <th className="p-3">Suitability</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Risk Score</th>
                    <th className="p-3">AQI Category</th>
                  </tr>

                </thead>

                <tbody>

                  {hourly.map((item) => (

                    <tr
                      key={item.time}
                      className="border-b border-slate-800 hover:bg-slate-800/30"
                    >

                      <td className="p-3 text-slate-300">
                        {formatTime(item.time)}
                      </td>

                      <td
                        className="p-3 font-semibold"
                        style={{
                          color: getColor(item.suitability_score)
                        }}
                      >
                        {item.suitability_score ?? "N/A"}
                      </td>

                      <td
                        className="p-3"
                        style={{
                          color: getColor(item.suitability_score)
                        }}
                      >
                        {item.suitability_level || "Unknown"}
                      </td>

                      <td className="p-3 text-slate-300">
                        {item.environmental_risk_score ?? "N/A"}
                      </td>

                      <td className="p-3 text-slate-400">
                        {item.aqi_category || "Unknown"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

              {hourly.length === 0 && (
                <p className="p-4 text-sm text-slate-400">
                  No hourly forecast records available.
                </p>
              )}

            </div>

          </div>

          {/* Disclaimer */}

          <div className="flex items-start gap-3 rounded-xl
            border border-amber-500/20 bg-amber-500/5 p-4">

            <AlertTriangle
              size={19}
              className="shrink-0 text-amber-400"
            />

            <p className="text-xs leading-relaxed text-slate-400">
              {result.disclaimer}
              {" "}Scores are heuristic estimates.
              Daylight, personal health, road conditions and
              local hazards are not fully assessed.
              Follow official environmental advisories.
            </p>

          </div>

        </>

      )}

    </section>
  );
}